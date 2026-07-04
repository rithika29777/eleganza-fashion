/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, Star, ArrowRight, ArrowLeft, Heart, Trash2, ShoppingCart, 
  Calendar, Gift, CheckCircle2, ChevronRight, Phone, Send, 
  Info, Eye, ShieldAlert, CheckCircle, RefreshCw, User as UserIcon,
  MessageCircle, MapPin, Mail, Clock
} from 'lucide-react';

import Header from './components/Header';
import Footer from './components/Footer';
import ProductCard from './components/ProductCard';
import AIStylist from './components/AIStylist';
import AdminDashboard from './components/AdminDashboard';
import StaffDashboard from './components/StaffDashboard';
import ReviewsSection from './components/ReviewsSection';
import CheckoutForm from './components/CheckoutForm';

import { Product, User, Cart, Wishlist, UserRole, Order, OrderStatus } from './types';

export default function App() {
  // Navigation & Router
  const [currentPage, setCurrentPage] = useState<string>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  // Authentication state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  // Active Catalog Products
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOption, setSortOption] = useState<string>('default');

  // Cart & Wishlist local caching synced with API
  const [cart, setCart] = useState<Cart | null>(null);
  const [wishlist, setWishlist] = useState<Wishlist | null>(null);

  // Detail View configurations
  const [activeDetailTab, setActiveDetailTab] = useState<'details' | 'materials' | 'care'>('details');
  const [detailSize, setDetailSize] = useState<string>('');
  const [detailColor, setDetailColor] = useState<string>('');
  const [detailQty, setDetailQty] = useState<number>(1);
  const [detailImgIdx, setDetailImgIdx] = useState<number>(0);

  // Contact form submission feedback
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactSubject, setContactSubject] = useState('Bridal Consulting');
  const [contactMsg, setContactMsg] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  // Auth Forms states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regError, setRegError] = useState('');

  // 1. Initial Load of Products
  const loadProducts = async () => {
    try {
      let url = '/api/products';
      const params = new URLSearchParams();
      if (activeCategory && activeCategory !== 'All') params.append('category', activeCategory);
      if (searchQuery) params.append('search', searchQuery);
      if (sortOption && sortOption !== 'default') params.append('sort', sortOption);

      if (params.toString()) url += `?${params.toString()}`;

      const res = await fetch(url);
      const data = await res.json();
      if (data.products) {
        setProducts(data.products);
      }
    } catch (e) {
      console.error('Error fetching catalog:', e);
    }
  };

  // 2. Initial Auth Restoration
  useEffect(() => {
    const savedToken = localStorage.getItem('eleganza_token');
    const savedUser = localStorage.getItem('eleganza_user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  // Sync products list whenever filters modify
  useEffect(() => {
    loadProducts();
  }, [activeCategory, searchQuery, sortOption]);

  // 3. Cart & Wishlist loaders once logged in
  const syncCartAndWishlist = async (activeToken: string) => {
    try {
      // Sync Cart
      const cartRes = await fetch('/api/cart', {
        headers: { 'Authorization': `Bearer ${activeToken}` }
      });
      const cartData = await cartRes.json();
      if (cartData.cart) setCart(cartData.cart);

      // Sync Wishlist
      const wishRes = await fetch('/api/wishlist', {
        headers: { 'Authorization': `Bearer ${activeToken}` }
      });
      const wishData = await wishRes.json();
      if (wishData.wishlist) setWishlist(wishData.wishlist);
    } catch (err) {
      console.error('Sync failed:', err);
    }
  };

  useEffect(() => {
    if (token) {
      syncCartAndWishlist(token);
    } else {
      setCart(null);
      setWishlist(null);
    }
  }, [token]);

  // Auth handlers
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await res.json();
      if (res.ok && data.user) {
        localStorage.setItem('eleganza_token', data.token);
        localStorage.setItem('eleganza_user', JSON.stringify(data.user));
        setToken(data.token);
        setCurrentUser(data.user);
        
        // Re-route appropriately
        if (data.user.role === UserRole.ADMIN) {
          setCurrentPage('admin');
        } else if (data.user.role === UserRole.STAFF) {
          setCurrentPage('staff');
        } else {
          setCurrentPage('shop');
        }
        
        // reset form
        setLoginEmail('');
        setLoginPassword('');
      } else {
        setLoginError(data.error || 'Invalid credentials');
      }
    } catch (err) {
      setLoginError('Server network offline.');
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          password: regPassword,
          phone: regPhone,
          address: regAddress
        })
      });
      const data = await res.json();
      if (res.ok && data.user) {
        alert('Registration complete! Proceed to log in.');
        // Auto transfer to login credentials
        setLoginEmail(regEmail);
        setLoginPassword(regPassword);
        
        setRegName('');
        setRegEmail('');
        setRegPassword('');
        setRegPhone('');
        setRegAddress('');
      } else {
        setRegError(data.error || 'Registration failed');
      }
    } catch (e) {
      setRegError('Server error.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('eleganza_token');
    localStorage.removeItem('eleganza_user');
    setToken(null);
    setCurrentUser(null);
    setCart(null);
    setWishlist(null);
    setCurrentPage('home');
  };

  // Quick Account switcher for sandbox evaluation
  const handleSandboxLogin = async (role: 'admin' | 'staff' | 'customer') => {
    let email = 'priya@gmail.com';
    let password = 'customer123';

    if (role === 'admin') {
      email = 'rithika94881@gmail.com';
      password = 'admin123';
    } else if (role === 'staff') {
      email = 'staff@eleganza.com';
      password = 'staff123';
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('eleganza_token', data.token);
        localStorage.setItem('eleganza_user', JSON.stringify(data.user));
        setToken(data.token);
        setCurrentUser(data.user);
        
        if (data.user.role === UserRole.ADMIN) {
          setCurrentPage('admin');
        } else if (data.user.role === UserRole.STAFF) {
          setCurrentPage('staff');
        } else {
          setCurrentPage('shop');
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Cart operations
  const handleAddToCart = async (productId: string, quantity: number, size: string, color: string) => {
    if (!token) {
      alert('Please log in first to manage your luxury shopping bag.');
      setCurrentPage('login');
      return;
    }
    try {
      const res = await fetch('/api/cart/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ productId, quantity, selectedSize: size, selectedColor: color })
      });
      const data = await res.json();
      if (res.ok && data.cart) {
        setCart(data.cart);
        alert('Item added to your shopping bag.');
      } else {
        alert(data.error || 'Cart update failed');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateCartQty = async (productId: string, quantity: number, size: string, color: string) => {
    if (!token) return;
    try {
      const res = await fetch('/api/cart/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ productId, quantity, selectedSize: size, selectedColor: color })
      });
      const data = await res.json();
      if (res.ok && data.cart) {
        setCart(data.cart);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRemoveCartItem = async (productId: string, size: string, color: string) => {
    if (!token) return;
    try {
      const res = await fetch('/api/cart/remove', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ productId, selectedSize: size, selectedColor: color })
      });
      const data = await res.json();
      if (res.ok && data.cart) {
        setCart(data.cart);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Wishlist toggle
  const handleToggleWishlist = async (productId: string) => {
    if (!token) {
      alert('Please log in first to bookmark items on your boutique wishlist.');
      setCurrentPage('login');
      return;
    }
    try {
      const res = await fetch('/api/wishlist/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ productId })
      });
      const data = await res.json();
      if (res.ok && data.wishlist) {
        setWishlist(data.wishlist);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Contact form submission
  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitted(false);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: contactName,
          email: contactEmail,
          phone: contactPhone,
          subject: contactSubject,
          message: contactMsg
        })
      });
      if (res.ok) {
        setContactSubmitted(true);
        setContactName('');
        setContactEmail('');
        setContactPhone('');
        setContactMsg('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Single Product view fetch
  const selectedProduct = products.find(p => p.id === selectedProductId);

  // Default values set for Product details once opened
  useEffect(() => {
    if (selectedProduct) {
      setDetailSize(selectedProduct.sizes[0] || 'Free Size');
      setDetailColor(selectedProduct.colors[0] || 'Default');
      setDetailQty(1);
      setDetailImgIdx(0);
    }
  }, [selectedProductId]);

  // Order List for customer
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const loadMyOrders = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.orders) setMyOrders(data.orders);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (currentPage === 'orders' && token) {
      loadMyOrders();
    }
  }, [currentPage, token]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF9F2]/30 text-neutral-800 font-sans selection:bg-[#4A0E1C]/25 selection:text-[#4A0E1C]">
      
      {/* Sandbox Access Panel (Floating or Header alert to make evaluation super easy) */}
      <div className="bg-[#FCF9F2] border-b border-[#EAD0A1] text-xs py-2.5 px-4 flex flex-wrap gap-3 items-center justify-center font-sans shadow-sm">
        <span className="font-semibold text-[#4A0E1C] uppercase tracking-wider flex items-center gap-1.5 shrink-0">
          <Sparkles className="h-4 w-4 text-[#C5A059]" /> Sandbox Role Switcher:
        </span>
        <div className="flex gap-2">
          <button
            onClick={() => handleSandboxLogin('admin')}
            className="bg-purple-100 hover:bg-purple-200 text-purple-800 font-bold px-2.5 py-1 rounded transition-colors text-[10px]"
          >
            Switch to Admin Role
          </button>
          <button
            onClick={() => handleSandboxLogin('staff')}
            className="bg-[#4A0E1C]/10 hover:bg-[#4A0E1C]/20 text-[#4A0E1C] font-bold px-2.5 py-1 rounded transition-colors text-[10px]"
          >
            Switch to Boutique Staff
          </button>
          <button
            onClick={() => handleSandboxLogin('customer')}
            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded transition-colors text-[10px]"
          >
            Switch to Customer Role
          </button>
        </div>
      </div>

      {/* Main Premium Header */}
      <Header
        currentUser={currentUser}
        onLogout={handleLogout}
        cartCount={cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0}
        wishlistCount={wishlist?.productIds?.length || 0}
        currentPage={currentPage}
        setCurrentPage={(page) => {
          setCurrentPage(page);
          setSelectedProductId(null); // Close details
        }}
        onSearch={(query) => {
          setSearchQuery(query);
          setActiveCategory('All');
        }}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        
        {/* ========================================== */}
        {/* VIEW 1: HOMEPAGE WITH EXQUISITE CAROUSEL */}
        {/* ========================================== */}
        {currentPage === 'home' && (
          <div className="space-y-12 md:space-y-16 animate-fadeIn">
            
            {/* Elegant Parallax/Image Hero section */}
            <div className="relative rounded-2xl overflow-hidden border-2 border-[#C5A059] shadow-md aspect-16/9 sm:aspect-21/9 max-h-[460px]">
              <img
                src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=1500"
                alt="Eleganza Premium Bridal Banner"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover brightness-[0.4]"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#1C050B]/80 via-transparent to-transparent flex items-center p-6 sm:p-12 md:p-16">
                <div className="max-w-xl space-y-4">
                  <span className="text-[10px] sm:text-xs font-semibold tracking-[0.3em] text-[#EAD0A1] uppercase font-sans">
                    Elite Indian Couture & Bridal Heritage
                  </span>
                  <h2 className="text-2xl sm:text-4xl md:text-5xl font-serif text-[#FCF9F2] tracking-wide leading-tight font-medium">
                    Grand Coimbatore Handlooms & Royal Lehengas
                  </h2>
                  <p className="text-[10px] sm:text-xs text-neutral-300 leading-relaxed font-sans max-w-md hidden sm:block">
                    Explore pure mulberry silk Kanchipurams, bespoke hand-embroidered wedding lehengas, and rich velvet party collections crafted by master weavers.
                  </p>
                  <div className="pt-3 flex gap-3.5 flex-wrap">
                    <button
                      onClick={() => { setCurrentPage('shop'); setActiveCategory('All'); }}
                      className="bg-[#4A0E1C] hover:bg-[#601224] text-[#EAD0A1] border border-[#EAD0A1] text-xs font-bold py-2.5 px-6 rounded uppercase tracking-wider transition-all cursor-pointer shadow-md"
                    >
                      Browse Boutique Catalog
                    </button>
                    <button
                      onClick={() => { setCurrentPage('contact'); }}
                      className="bg-transparent hover:bg-white/10 text-white border border-white text-xs font-bold py-2.5 px-6 rounded uppercase tracking-wider transition-all cursor-pointer"
                    >
                      Book Style Consult
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Category Circles Row */}
            <div className="space-y-4 text-center">
              <span className="text-[10px] font-bold uppercase text-[#C5A059] tracking-widest block font-sans">
                Heritage Collections
              </span>
              <h3 className="text-xl sm:text-2xl font-serif text-[#4A0E1C] tracking-wide font-medium">
                Sartorial Categories
              </h3>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-4">
                {[
                  { id: 'Sarees', label: 'Bespoke Silk Sarees', img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=300' },
                  { id: 'Lehengas', label: 'Bridal Lehengas', img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=300' },
                  { id: 'Party Wear', label: 'Elite Party Wear', img: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&q=80&w=300' },
                  { id: 'Ethnic Wear', label: 'Traditional Suits', img: 'https://images.unsplash.com/photo-1608962914073-b63e9c730865?auto=format&fit=crop&q=80&w=300' },
                ].map(cat => (
                  <div
                    key={cat.id}
                    onClick={() => { setActiveCategory(cat.id); setCurrentPage('shop'); }}
                    className="group cursor-pointer text-center space-y-3"
                  >
                    <div className="aspect-square rounded-full overflow-hidden border-2 border-[#EAD0A1] group-hover:border-[#4A0E1C] transition-all p-1 bg-white shadow-xs">
                      <img src={cat.img} alt="" className="h-full w-full object-cover rounded-full group-hover:scale-105 transition-transform" />
                    </div>
                    <span className="text-xs uppercase tracking-widest font-sans font-semibold text-[#4A0E1C] group-hover:text-[#C5A059] block">
                      {cat.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Promoted Banner block */}
            <div className="bg-[#4A0E1C] text-[#EAD0A1] border-2 border-[#C5A059] rounded-2xl p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md relative overflow-hidden">
              <div className="absolute -right-12 -bottom-12 opacity-10 text-white"><Sparkles className="h-64 w-64" /></div>
              <div className="space-y-2.5 max-w-xl text-center md:text-left">
                <span className="bg-[#EAD0A1] text-[#4A0E1C] px-2.5 py-0.5 rounded text-[9px] font-bold tracking-widest uppercase inline-block font-sans">
                  Exclusive Privé Feature
                </span>
                <h3 className="text-lg sm:text-2xl font-serif tracking-wide font-medium">
                  What is Your Personal Bridal Style Code?
                </h3>
                <p className="text-[11px] leading-relaxed text-[#FCF9F2]/80 font-sans">
                  Connect instantly with our bespoke AI Stylist. Choose colors, set wedding budgets, list your custom design constraints, and watch Gemini curate matching silk garments directly from our boutique.
                </p>
              </div>
              <button
                onClick={() => { setCurrentPage('shop'); setActiveCategory('All'); setTimeout(() => {
                  const element = document.getElementById('ai-stylist-anchor');
                  if (element) element.scrollIntoView({ behavior: 'smooth' });
                }, 100); }}
                className="bg-[#FCF9F2] hover:bg-[#EAD0A1] text-[#4A0E1C] font-bold py-3 px-8 rounded text-xs uppercase tracking-widest transition-colors cursor-pointer shadow-lg shrink-0"
              >
                Launch AI Consultant
              </button>
            </div>

            {/* Grid: Selected New Arrivals */}
            <div className="space-y-6">
              <div className="flex justify-between items-baseline border-b border-[#EAD0A1]/60 pb-3">
                <h3 className="font-serif text-lg sm:text-2xl text-[#4A0E1C] font-semibold tracking-wide">
                  New High-Couture Arrivals
                </h3>
                <button onClick={() => { setCurrentPage('shop'); setActiveCategory('All'); }} className="text-xs text-[#C5A059] font-sans hover:underline flex items-center gap-1 font-semibold">
                  <span>View All Designs</span> <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                {products.slice(0, 4).map(product => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={handleAddToCart}
                    onToggleWishlist={handleToggleWishlist}
                    isWishlisted={wishlist?.productIds?.includes(product.id) || false}
                    onSelectProduct={(id) => {
                      setSelectedProductId(id);
                      setCurrentPage('product-details');
                    }}
                  />
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ========================================== */}
        {/* VIEW 2: SHOP WITH SEARCH, SORTS, CATEGORIES */}
        {/* ========================================== */}
        {currentPage === 'shop' && (
          <div className="space-y-10 animate-fadeIn font-sans">
            
            {/* Title / Header */}
            <div className="text-center space-y-2">
              <h2 className="font-serif text-2xl sm:text-3xl text-[#4A0E1C] font-semibold tracking-wide">
                Eleganza Boutique Catalog
              </h2>
              <p className="text-xs text-neutral-500 max-w-xl mx-auto">
                Discover curated handlooms, luxury bridal wear, festive lehengas, and pure zari borders meticulously chosen for Coimbatore’s elite.
              </p>
            </div>

            {/* Catalog Controls Grid (Categories list & Sort options) */}
            <div className="bg-white border border-[#EAD0A1]/60 rounded-xl p-4 flex flex-col md:flex-row gap-4 justify-between items-center text-xs">
              
              {/* Category buttons list */}
              <div className="flex flex-wrap gap-2 justify-center md:justify-start w-full md:w-auto">
                {['All', 'Sarees', 'Lehengas', 'Bridal Wear', 'Party Wear', 'Ethnic Wear'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`py-1.5 px-3.5 rounded-full border transition-all cursor-pointer font-medium ${
                      activeCategory === cat
                        ? 'bg-[#4A0E1C] text-[#EAD0A1] border-[#4A0E1C]'
                        : 'bg-neutral-50 text-neutral-600 border-neutral-200 hover:border-[#4A0E1C]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Sorting and item count indicator */}
              <div className="flex items-center gap-3 w-full md:w-auto justify-end border-t md:border-t-0 pt-3 md:pt-0">
                <span className="text-neutral-400 font-medium font-mono shrink-0">
                  {products.length} elegant garments found
                </span>
                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                  className="bg-neutral-50 border border-[#EAD0A1]/60 rounded py-1.5 px-3.5 text-neutral-600 focus:outline-none"
                >
                  <option value="default">Default curation</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Stars Rating</option>
                </select>
              </div>

            </div>

            {/* Active search queries overview */}
            {searchQuery && (
              <p className="text-xs text-neutral-500 bg-white border border-neutral-100 rounded-md p-3">
                Showing results for search query: <strong className="text-[#4A0E1C]">"{searchQuery}"</strong>
                <button onClick={() => setSearchQuery('')} className="text-red-500 hover:underline font-bold ml-2">Clear search</button>
              </p>
            )}

            {/* Products Cards Grid */}
            {products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                {products.map(product => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={handleAddToCart}
                    onToggleWishlist={handleToggleWishlist}
                    isWishlisted={wishlist?.productIds?.includes(product.id) || false}
                    onSelectProduct={(id) => {
                      setSelectedProductId(id);
                      setCurrentPage('product-details');
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-white border border-dashed border-[#EAD0A1] rounded-lg font-medium text-neutral-400">
                No couture garments currently match the active criteria. Try broadening your categories or clear search filters.
              </div>
            )}

            {/* Embedded AI Stylist Widget Anchor */}
            <div id="ai-stylist-anchor" className="pt-8">
              <AIStylist
                products={products}
                onSelectProduct={(id) => {
                  setSelectedProductId(id);
                  setCurrentPage('product-details');
                }}
                wishlistProductIds={wishlist?.productIds || []}
              />
            </div>

          </div>
        )}

        {/* ========================================== */}
        {/* VIEW 3: SINGLE PRODUCT DETAILS VIEW SCREEN */}
        {/* ========================================== */}
        {currentPage === 'product-details' && selectedProduct && (
          <div className="space-y-12 animate-fadeIn">
            
            {/* Back to boutique shortcut link */}
            <button
              onClick={() => { setCurrentPage('shop'); setSelectedProductId(null); }}
              className="inline-flex items-center gap-1 text-[#4A0E1C] hover:text-[#C5A059] text-xs font-bold uppercase tracking-wider transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> <span>Back to Boutique Catalog</span>
            </button>

            {/* Layout Grid: Images Frame & Purchase Controls */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 font-sans text-xs">
              
              {/* Image Carousel (5 cols) */}
              <div className="lg:col-span-5 space-y-4">
                
                {/* Active Image frame */}
                <div className="aspect-3/4 overflow-hidden rounded-xl border border-[#EAD0A1] bg-white relative">
                  <img
                    src={selectedProduct.images[detailImgIdx] || selectedProduct.images[0]}
                    alt={selectedProduct.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  {selectedProduct.discount > 0 && (
                    <span className="absolute top-4 left-4 bg-[#4A0E1C] text-[#EAD0A1] py-1 px-3 rounded text-[9px] font-bold uppercase tracking-widest border border-[#EAD0A1]">
                      {selectedProduct.discount}% OFF VOUCHER
                    </span>
                  )}
                </div>

                {/* Sub-images thumbnail selectors */}
                {selectedProduct.images.length > 1 && (
                  <div className="flex gap-2">
                    {selectedProduct.images.map((imgUrl, idx) => (
                      <button
                        key={idx}
                        onClick={() => setDetailImgIdx(idx)}
                        className={`aspect-3/4 h-16 rounded border overflow-hidden bg-white ${
                          detailImgIdx === idx ? 'border-[#4A0E1C] ring-1 ring-[#4A0E1C]' : 'border-[#EAD0A1]'
                        }`}
                      >
                        <img src={imgUrl} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Order Controls Pane (7 cols) */}
              <div className="lg:col-span-7 space-y-6">
                
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-[#C5A059] font-bold">
                    {selectedProduct.category}
                  </span>
                  <h2 className="font-serif text-xl sm:text-2xl text-[#4A0E1C] font-semibold tracking-wide leading-snug mt-1">
                    {selectedProduct.name}
                  </h2>

                  {/* Rating star counts */}
                  <div className="flex items-center gap-1.5 mt-2">
                    <div className="flex text-[#C5A059]">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`h-4 w-4 ${idx < Math.round(selectedProduct.rating) ? 'fill-[#C5A059]' : 'text-neutral-200'}`}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] text-neutral-500 font-mono font-semibold">
                      ({selectedProduct.rating} / 5 stars over {selectedProduct.reviews.length} consultations)
                    </span>
                  </div>
                </div>

                {/* Price Display */}
                <div className="bg-[#FCF9F2] border border-[#EAD0A1]/60 rounded-lg p-4 flex items-baseline gap-3">
                  <span className="text-xl font-bold text-[#4A0E1C] font-mono">
                    ₹{Math.round(selectedProduct.price * (1 - selectedProduct.discount / 100)).toLocaleString('en-IN')}
                  </span>
                  {selectedProduct.discount > 0 && (
                    <>
                      <span className="text-xs line-through text-neutral-400 font-mono">
                        ₹{selectedProduct.price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] text-[#4A0E1C] font-bold uppercase tracking-wider bg-white border border-[#EAD0A1]/60 px-1.5 py-0.5 rounded">
                        Saves ₹{Math.round(selectedProduct.price * (selectedProduct.discount / 100)).toLocaleString('en-IN')}
                      </span>
                    </>
                  )}
                </div>

                {/* Form Elements for Buying */}
                <div className="space-y-4 text-neutral-600">
                  
                  {/* Select size */}
                  <div>
                    <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2">
                      Available Boutique Sizes
                    </label>
                    <div className="flex gap-2">
                      {selectedProduct.sizes.map(size => (
                        <button
                          key={size}
                          onClick={() => setDetailSize(size)}
                          className={`py-1.5 px-3 rounded border text-xs font-semibold ${
                            detailSize === size
                              ? 'bg-[#4A0E1C] text-[#EAD0A1] border-[#4A0E1C]'
                              : 'bg-white border-neutral-300 hover:border-[#4A0E1C]'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Select colors */}
                  <div>
                    <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2">
                      Color Swatches
                    </label>
                    <div className="flex gap-2">
                      {selectedProduct.colors.map(color => (
                        <button
                          key={color}
                          onClick={() => setDetailColor(color)}
                          className={`py-1.5 px-3 rounded border text-xs font-medium ${
                            detailColor === color
                              ? 'bg-[#4A0E1C] text-[#EAD0A1] border-[#4A0E1C]'
                              : 'bg-white border-neutral-300 hover:border-[#4A0E1C]'
                          }`}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quantity and stock check */}
                  <div className="flex items-center gap-4 pt-2">
                    <div>
                      <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-1.5">
                        Quantity
                      </label>
                      <div className="flex items-center border border-neutral-300 rounded bg-white w-24 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setDetailQty(Math.max(1, detailQty - 1))}
                          className="py-1 px-3 bg-neutral-50 hover:bg-neutral-100 text-[#4A0E1C] font-bold border-r"
                        >
                          -
                        </button>
                        <span className="flex-1 text-center font-bold text-xs">{detailQty}</span>
                        <button
                          type="button"
                          onClick={() => setDetailQty(Math.min(selectedProduct.stock, detailQty + 1))}
                          className="py-1 px-3 bg-neutral-50 hover:bg-neutral-100 text-[#4A0E1C] font-bold border-l"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="text-[11px]">
                      <p className="font-semibold text-neutral-500">Inventory Stock Status:</p>
                      <span className={`font-bold ${selectedProduct.stock > 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                        {selectedProduct.stock > 0 ? `In Stock (${selectedProduct.stock} items left in loom)` : 'Completely Sold Out'}
                      </span>
                    </div>
                  </div>

                </div>

                {/* Main purchase buttons action block */}
                <div className="flex gap-4 pt-4 border-t border-neutral-100">
                  <button
                    onClick={() => handleAddToCart(selectedProduct.id, detailQty, detailSize, detailColor)}
                    disabled={selectedProduct.stock <= 0}
                    className="flex-1 bg-[#4A0E1C] hover:bg-[#601224] text-[#EAD0A1] border border-[#EAD0A1] py-3 px-6 rounded text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    <span>Add to Shopping Bag</span>
                  </button>

                  <button
                    onClick={() => handleToggleWishlist(selectedProduct.id)}
                    className={`py-3 px-4 rounded border text-xs transition-colors flex items-center justify-center ${
                      wishlist?.productIds?.includes(selectedProduct.id)
                        ? 'border-[#4A0E1C] bg-red-50 text-[#4A0E1C]'
                        : 'border-neutral-300 hover:border-[#4A0E1C] text-neutral-600 bg-white'
                    }`}
                    title="Bookmark in Wishlist"
                  >
                    <Heart className={`h-4.5 w-4.5 ${wishlist?.productIds?.includes(selectedProduct.id) ? 'fill-[#4A0E1C]' : ''}`} />
                  </button>
                </div>

                {/* Sub Description Tabs */}
                <div className="pt-6 border-t border-neutral-100 space-y-4">
                  
                  {/* Tabs header */}
                  <div className="flex border-b border-neutral-200 text-[10px] font-bold uppercase tracking-wider">
                    {[
                      { id: 'details', label: 'Garment Weaving Details' },
                      { id: 'materials', label: 'Loom & Fabric Specifications' },
                      { id: 'care', label: 'Couture Maintenance & Care' },
                    ].map(tab => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveDetailTab(tab.id as any)}
                        className={`py-2 px-3.5 border-b-2 -mb-px transition-colors ${
                          activeDetailTab === tab.id
                            ? 'border-[#4A0E1C] text-[#4A0E1C]'
                            : 'border-transparent text-neutral-400 hover:text-neutral-700'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Tab Body */}
                  <div className="text-xs leading-relaxed text-neutral-600">
                    {activeDetailTab === 'details' && (
                      <p>{selectedProduct.description}</p>
                    )}
                    {activeDetailTab === 'materials' && (
                      <ul className="list-disc list-inside space-y-1">
                        <li><strong>Fabric Blend:</strong> 100% pure premium high-twist mulberry silk with gold zari borders.</li>
                        <li><strong>Weave Complexity:</strong> Master hand-spun handloom warp & weft alignment from Coimbatore and Kanchipuram looms.</li>
                        <li><strong>Drape Recommendation:</strong> Best accompanied with formal wedding heavy gold pleats or royal shoulder trails.</li>
                      </ul>
                    )}
                    {activeDetailTab === 'care' && (
                      <ul className="list-disc list-inside space-y-1">
                        <li><strong>Dry Clean Only:</strong> Strictly recommend luxury dry cleaning for preservation.</li>
                        <li><strong>Ironing Style:</strong> Low heat steam iron under a protective thin muslin cloth overlay.</li>
                        <li><strong>Wardrobe Storage:</strong> Keep wrapped inside dark tissue/cotton muslin bags away from direct solar humidity.</li>
                      </ul>
                    )}
                  </div>

                </div>

              </div>

            </div>

            {/* Embedded Active Customer Reviews section */}
            <div className="border-t border-[#EAD0A1]/60 pt-10">
              <ReviewsSection
                productId={selectedProduct.id}
                reviews={selectedProduct.reviews}
                currentUser={currentUser}
                onReviewSubmitted={(updatedReviews, averageRating) => {
                  // Dynamically update product in our local state to reflect instantly
                  const copy = [...products];
                  const idx = copy.findIndex(p => p.id === selectedProduct.id);
                  if (idx !== -1) {
                    copy[idx].reviews = updatedReviews;
                    copy[idx].rating = averageRating;
                    setProducts(copy);
                  }
                }}
                token={token}
              />
            </div>

          </div>
        )}

        {/* ========================================== */}
        {/* VIEW 4: OUR STORY TIMELINE */}
        {/* ========================================== */}
        {currentPage === 'about' && (
          <div className="space-y-10 animate-fadeIn text-neutral-600 leading-relaxed font-sans text-xs">
            
            {/* Header */}
            <div className="text-center space-y-2">
              <h2 className="font-serif text-2xl sm:text-3xl text-[#4A0E1C] font-semibold tracking-wide">
                The Heritage of Eleganza
              </h2>
              <p className="text-xs text-neutral-500 max-w-xl mx-auto uppercase tracking-wider font-semibold">
                Empowering handloom artisans in Coimbatore since 1996
              </p>
            </div>

            {/* Imagery Banner & description */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center pt-4">
              <div className="aspect-16/11 rounded-lg overflow-hidden border border-[#EAD0A1] bg-white">
                <img
                  src="https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=600"
                  alt="Traditional Handlooms"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-4 text-xs">
                <h3 className="font-serif text-base font-semibold text-[#4A0E1C] tracking-wide">
                  Where Hand-Weaving Meets Regal Luxury
                </h3>
                <p>
                  At Eleganza, we believe a garment is not merely fabric—it is a canvas of regional heritage. For over three decades, our flagship boutique on Thilagar Street has curated India’s premier ethnic collection for royal weddings, grand temple festivals, and elite social gatherings.
                </p>
                <p>
                  Every gold thread zari warp, every custom lehenga embroidery bead, and every hand-twist velvet suite represents a sustainable livelihood for handloom clusters surrounding Coimbatore and Kanchipuram. Under the direction of our master weaver, we translate legacy methods into contemporary luxury fits.
                </p>
                
                {/* Visual points */}
                <div className="grid grid-cols-2 gap-4 pt-2 font-serif text-[#4A0E1C] font-medium">
                  <div className="border-l-2 border-[#C5A059] pl-3">
                    <p className="text-xl">100%</p>
                    <p className="text-[10px] uppercase font-sans text-neutral-500">Pure Certified Silk</p>
                  </div>
                  <div className="border-l-2 border-[#C5A059] pl-3">
                    <p className="text-xl">150+</p>
                    <p className="text-[10px] uppercase font-sans text-neutral-500">Artisan Looms Supported</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ========================================== */}
        {/* VIEW 5: CONTACT US & INQUIRY FORM */}
        {/* ========================================== */}
        {currentPage === 'contact' && (
          <div className="space-y-10 animate-fadeIn text-neutral-600 font-sans text-xs">
            
            {/* Header */}
            <div className="text-center space-y-2">
              <h2 className="font-serif text-2xl sm:text-3xl text-[#4A0E1C] font-semibold tracking-wide">
                Boutique Consulting & Contact Us
              </h2>
              <p className="text-xs text-neutral-500 max-w-xl mx-auto">
                Reach out to schedule a private bridal trunk-show or secure bespoke measurements.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
              
              {/* Form (7 cols) */}
              <div className="lg:col-span-7 bg-white border border-[#EAD0A1] rounded-xl p-5 sm:p-6 shadow-sm">
                
                {contactSubmitted ? (
                  <div className="text-center py-12 space-y-3">
                    <CheckCircle className="h-12 w-12 text-[#25D366] mx-auto" />
                    <h4 className="font-serif text-sm font-semibold text-[#4A0E1C]">Trunk Consultation Request Confirmed!</h4>
                    <p className="max-w-md mx-auto text-neutral-500">
                      We have received your style notes. A specialist consultant from our Thilagar Street boutique will call you back within 2 hours.
                    </p>
                    <button
                      onClick={() => setContactSubmitted(false)}
                      className="text-xs font-bold text-[#4A0E1C] hover:underline"
                    >
                      Submit another query
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <h3 className="font-serif text-sm font-semibold text-[#4A0E1C] border-b border-neutral-100 pb-2 mb-4">
                      Request Private Styling Consultation
                    </h3>

                    <div>
                      <label className="block font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Full Name</label>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="e.g. Anandhi Ramakrishnan"
                        className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Email address</label>
                        <input
                          type="email"
                          required
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="e.g. anandhi@gmail.com"
                          className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Phone Number</label>
                        <input
                          type="tel"
                          required
                          value={contactPhone}
                          onChange={(e) => setContactPhone(e.target.value)}
                          placeholder="10-digit mobile"
                          className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Consultation Theme</label>
                      <select
                        value={contactSubject}
                        onChange={(e) => setContactSubject(e.target.value)}
                        className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800"
                      >
                        <option value="Bridal Consulting">Bridal Wear Custom Stitching</option>
                        <option value="Artisan Bulk Order">Bulk Handloom Zari Sarees</option>
                        <option value="Sizing Appointment">In-Boutique Physical Trial Session</option>
                        <option value="Other couture queries">General Inquiries</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Style requirements / Special Messages</label>
                      <textarea
                        required
                        rows={4}
                        placeholder="Elaborate on preferred silk colors, lehenga sleeve fittings, height measurements, wedding date constraints..."
                        value={contactMsg}
                        onChange={(e) => setContactMsg(e.target.value)}
                        className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800 focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="bg-[#4A0E1C] hover:bg-[#601224] text-[#EAD0A1] border border-[#EAD0A1] py-2.5 px-6 rounded font-semibold uppercase tracking-wider cursor-pointer shadow-sm w-full sm:w-auto"
                    >
                      Book Consultation
                    </button>
                  </form>
                )}

              </div>

              {/* Sidebar contacts (5 cols) */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* Contact Coordinates */}
                <div className="bg-[#FCF9F2] border border-[#EAD0A1] rounded-xl p-5 space-y-4">
                  <h3 className="font-serif text-sm font-semibold text-[#4A0E1C] border-b border-[#EAD0A1] pb-2">
                    Coimbatore Boutique Coordinates
                  </h3>

                  <ul className="space-y-4">
                    <li className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-[#C5A059] shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-[#4A0E1C] block uppercase text-[10px] tracking-wider font-semibold">Street Address</strong>
                        <span className="leading-relaxed text-neutral-600 pt-0.5 block">
                          36/F, Thilagar 2nd Street,<br />
                          SN Palayam, Coimbatore - 641007,<br />
                          Tamil Nadu, India
                        </span>
                      </div>
                    </li>

                    <li className="flex items-center gap-3">
                      <Phone className="h-4.5 w-4.5 text-[#C5A059] shrink-0" />
                      <div>
                        <strong className="text-[#4A0E1C] block uppercase text-[10px] tracking-wider font-semibold">Customer Relations Phone</strong>
                        <a href="tel:+919488149176" className="text-neutral-600 hover:underline hover:text-[#4A0E1C] block mt-0.5">
                          +91 94881 49176
                        </a>
                      </div>
                    </li>

                    <li className="flex items-center gap-3">
                      <Mail className="h-4.5 w-4.5 text-[#C5A059] shrink-0" />
                      <div>
                        <strong className="text-[#4A0E1C] block uppercase text-[10px] tracking-wider font-semibold">Corporate Email Channel</strong>
                        <a href="mailto:rithika94881@gmail.com" className="text-neutral-600 hover:underline hover:text-[#4A0E1C] block mt-0.5 break-all">
                          rithika94881@gmail.com
                        </a>
                      </div>
                    </li>

                    <li className="flex items-start gap-3">
                      <Clock className="h-4.5 w-4.5 text-[#C5A059] shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-[#4A0E1C] block uppercase text-[10px] tracking-wider font-semibold">Boutique Operating Hours</strong>
                        <span className="text-neutral-600 pt-0.5 block">
                          Monday to Sunday: 09:30 AM – 08:30 PM IST
                        </span>
                      </div>
                    </li>
                  </ul>
                </div>

                {/* Simulated Google Map Frame */}
                <div className="bg-white border border-[#EAD0A1] rounded-xl p-4 space-y-2">
                  <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Boutique Map Location</span>
                  <div className="h-44 w-full bg-neutral-100 rounded border border-neutral-200 overflow-hidden relative flex items-center justify-center text-center">
                    {/* Simulated vector styled Coimbatore layout */}
                    <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]" />
                    <div className="space-y-1 p-4 relative">
                      <MapPin className="h-7 w-7 text-[#4A0E1C] mx-auto animate-bounce" />
                      <p className="font-serif font-semibold text-[#4A0E1C]">Eleganza Coimbatore</p>
                      <p className="text-[9px] text-neutral-400">Adjacent to SN Palayam Main Road junctions</p>
                    </div>
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* ========================================== */}
        {/* VIEW 6: SHOPPING BAG REVIEW */}
        {/* ========================================== */}
        {currentPage === 'cart' && (
          <div className="space-y-10 animate-fadeIn text-xs text-neutral-600 font-sans">
            
            {/* Header */}
            <div className="border-b border-[#EAD0A1]/60 pb-4">
              <h2 className="font-serif text-2xl text-[#4A0E1C] font-semibold tracking-wide">
                Your Luxury Shopping Bag
              </h2>
              <p className="text-neutral-400 mt-1">Review items from pure Coimbatore handlooms before secure payment gateway transit.</p>
            </div>

            {cart && cart.items.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Items grid (8 cols) */}
                <div className="lg:col-span-8 space-y-4">
                  {cart.items.map((item, idx) => {
                    const discountedPrice = Math.round(item.price * (1 - item.discount / 100));
                    return (
                      <div
                        key={idx}
                        className="bg-white border border-[#EAD0A1]/60 rounded-xl p-4 flex flex-col sm:flex-row gap-4 items-center justify-between shadow-2xs"
                      >
                        <div className="flex gap-4 items-center w-full sm:w-auto">
                          <img
                            src={item.image}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="h-20 w-16 object-cover rounded border"
                          />
                          <div className="min-w-0">
                            <h3 onClick={() => { setSelectedProductId(item.productId); setCurrentPage('product-details'); }} className="font-serif font-semibold text-sm text-[#4A0E1C] truncate hover:underline cursor-pointer">
                              {item.name}
                            </h3>
                            <p className="text-[10px] text-neutral-400 mt-0.5 font-mono">
                              Couture Size: {item.size} | Color: {item.color}
                            </p>
                            
                            {/* Pricing */}
                            <div className="flex items-baseline gap-2 mt-1.5">
                              <span className="font-bold text-[#4A0E1C] font-mono">₹{discountedPrice.toLocaleString('en-IN')}</span>
                              {item.discount > 0 && (
                                <span className="line-through text-[10px] text-neutral-400 font-mono">₹{item.price.toLocaleString('en-IN')}</span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Modifiers */}
                        <div className="flex items-center gap-6 justify-between w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0">
                          
                          {/* Qty controller */}
                          <div className="flex items-center border rounded bg-neutral-50 overflow-hidden w-24">
                            <button
                              onClick={() => handleUpdateCartQty(item.productId, Math.max(1, item.quantity - 1), item.size, item.color)}
                              className="py-1 px-3 hover:bg-neutral-100 text-[#4A0E1C] font-bold border-r"
                            >
                              -
                            </button>
                            <span className="flex-1 text-center font-bold font-mono">{item.quantity}</span>
                            <button
                              onClick={() => handleUpdateCartQty(item.productId, item.quantity + 1, item.size, item.color)}
                              className="py-1 px-3 hover:bg-neutral-100 text-[#4A0E1C] font-bold border-l"
                            >
                              +
                            </button>
                          </div>

                          {/* Line total price */}
                          <div className="text-right shrink-0">
                            <p className="font-mono font-bold text-[#4A0E1C] text-sm">
                              ₹{(discountedPrice * item.quantity).toLocaleString('en-IN')}
                            </p>
                            <button
                              onClick={() => handleRemoveCartItem(item.productId, item.size, item.color)}
                              className="text-[10px] text-neutral-400 hover:text-red-600 flex items-center gap-0.5 justify-end mt-1 font-semibold"
                            >
                              <Trash2 className="h-3.5 w-3.5" /> Remove
                            </button>
                          </div>

                        </div>

                      </div>
                    );
                  })}
                </div>

                {/* Cart Subtotal Panel (4 cols) */}
                <div className="lg:col-span-4 bg-[#FCF9F2] border border-[#EAD0A1] rounded-xl p-5 sm:p-6 space-y-4 shadow-sm h-fit">
                  <h3 className="font-serif text-sm font-semibold text-[#4A0E1C] border-b border-[#EAD0A1] pb-2">
                    Bag Valuation
                  </h3>

                  <div className="space-y-3 font-sans">
                    <div className="flex justify-between text-neutral-500 font-medium">
                      <span>Total Pieces</span>
                      <span className="font-mono font-semibold">{cart.items.reduce((sum, i) => sum + i.quantity, 0)} units</span>
                    </div>

                    <div className="flex justify-between text-neutral-500 font-medium">
                      <span>Subtotal Price</span>
                      <span className="font-mono font-semibold">
                        ₹{cart.items.reduce((sum, item) => sum + (item.price * (1 - item.discount / 100)) * item.quantity, 0).toLocaleString('en-IN')}
                      </span>
                    </div>

                    <p className="text-[10px] text-neutral-400 italic leading-relaxed pt-2">
                      *Voucher coupon applications, tax specifications, and shipping schedules will be configured on the subsequent checkout screen.
                    </p>
                  </div>

                  <button
                    onClick={() => setCurrentPage('checkout')}
                    className="w-full bg-[#4A0E1C] hover:bg-[#601224] text-[#EAD0A1] border border-[#EAD0A1] py-3.5 rounded text-xs font-bold uppercase tracking-widest cursor-pointer shadow-md transition-all flex items-center justify-center gap-1.5"
                  >
                    <span>Proceed to Secured Checkout</span>
                    <ArrowRight className="h-4 w-4 text-[#EAD0A1]" />
                  </button>
                </div>

              </div>
            ) : (
              <div className="text-center py-16 bg-white border border-dashed border-[#EAD0A1] rounded-lg">
                <ShoppingCart className="h-10 w-10 text-neutral-300 mx-auto mb-2" />
                <p className="text-neutral-400 italic">Your luxury shopping bag is currently empty.</p>
                <button
                  onClick={() => setCurrentPage('shop')}
                  className="bg-[#4A0E1C] text-[#EAD0A1] border border-[#EAD0A1] py-2 px-5 rounded uppercase tracking-wider text-[10px] font-bold mt-4"
                >
                  Return To Boutique
                </button>
              </div>
            )}

          </div>
        )}

        {/* ========================================== */}
        {/* VIEW 7: WISHLIST BOOKMARKS */}
        {/* ========================================== */}
        {currentPage === 'wishlist' && (
          <div className="space-y-10 animate-fadeIn text-xs text-neutral-600 font-sans">
            
            {/* Header */}
            <div className="border-b border-[#EAD0A1]/60 pb-4">
              <h2 className="font-serif text-2xl text-[#4A0E1C] font-semibold tracking-wide">
                Your Bookmark Wishlist
              </h2>
              <p className="text-neutral-400 mt-1">Keep track of your favorite handlooms and boutique bridal lehengas.</p>
            </div>

            {wishlist && wishlist.productIds.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                {products
                  .filter(p => wishlist.productIds.includes(p.id))
                  .map(product => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onAddToCart={handleAddToCart}
                      onToggleWishlist={handleToggleWishlist}
                      isWishlisted={true}
                      onSelectProduct={(id) => {
                        setSelectedProductId(id);
                        setCurrentPage('product-details');
                      }}
                    />
                  ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-white border border-dashed border-[#EAD0A1] rounded-lg">
                <Heart className="h-10 w-10 text-neutral-300 mx-auto mb-2" />
                <p className="text-neutral-400 italic">No designs currently pinned in your boutique wishlist.</p>
                <button
                  onClick={() => setCurrentPage('shop')}
                  className="bg-[#4A0E1C] text-[#EAD0A1] border border-[#EAD0A1] py-2 px-5 rounded uppercase tracking-wider text-[10px] font-bold mt-4 animate-pulse"
                >
                  Examine Boutique Catalog
                </button>
              </div>
            )}

          </div>
        )}

        {/* ========================================== */}
        {/* VIEW 8: CHECKOUT WORKFLOW SCREEN */}
        {/* ========================================== */}
        {currentPage === 'checkout' && (
          <div className="space-y-8 animate-fadeIn">
            
            <div className="border-b border-[#EAD0A1]/60 pb-4">
              <h2 className="font-serif text-2xl text-[#4A0E1C] font-semibold tracking-wide">
                Boutique Secure Escrow Settlement
              </h2>
              <p className="text-xs text-neutral-400 mt-1">Complete your delivery coordinates and select your preferred payment mode.</p>
            </div>

            <CheckoutForm
              cart={cart}
              currentUser={currentUser}
              token={token || ''}
              onBackToCart={() => setCurrentPage('cart')}
              onOrderPlaced={(order) => {
                alert(`Congratulations! Your royal order has been registered under ID: ${order.id}.`);
                setCurrentPage('orders');
              }}
            />

          </div>
        )}

        {/* ========================================== */}
        {/* VIEW 9: CUSTOMER ORDER HISTORY LOGS */}
        {/* ========================================== */}
        {currentPage === 'orders' && (
          <div className="space-y-10 animate-fadeIn text-xs text-neutral-600 font-sans">
            
            {/* Header */}
            <div className="border-b border-[#EAD0A1]/60 pb-4">
              <h2 className="font-serif text-2xl text-[#4A0E1C] font-semibold tracking-wide">
                Your Order Histories
              </h2>
              <p className="text-neutral-400 mt-1">Audit active dispatch tracks, tracking codes, and billing summaries.</p>
            </div>

            {myOrders.length > 0 ? (
              <div className="space-y-6">
                {myOrders.map(order => (
                  <div key={order.id} className="bg-white border border-[#EAD0A1] rounded-xl p-5 space-y-4 shadow-sm">
                    
                    {/* Top Order header info */}
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-3">
                      <div>
                        <p className="text-[10px] uppercase text-neutral-400 font-bold">Transaction Reference</p>
                        <h3 className="font-mono text-sm font-bold text-[#4A0E1C]">{order.id}</h3>
                      </div>

                      <div>
                        <p className="text-[10px] uppercase text-neutral-400 font-bold">Placed Date</p>
                        <p className="font-semibold text-neutral-700">{new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}</p>
                      </div>

                      <div>
                        <p className="text-[10px] uppercase text-neutral-400 font-bold">Fulfillment Tracks</p>
                        <span className={`inline-block mt-1 px-2.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                          order.status === OrderStatus.DELIVERED ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' :
                          order.status === OrderStatus.SHIPPED ? 'bg-blue-50 text-blue-800 border border-blue-200' :
                          order.status === OrderStatus.PROCESSING ? 'bg-indigo-50 text-indigo-800 border border-indigo-200' : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>

                    {/* Order products list */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      
                      {/* Products (Col span 2) */}
                      <div className="md:col-span-2 space-y-3">
                        <p className="text-[10px] uppercase text-neutral-400 font-bold">Garments Secured</p>
                        <div className="space-y-2.5">
                          {order.items.map((it, idx) => (
                            <div key={idx} className="flex gap-3 bg-neutral-50/50 p-2.5 rounded border border-neutral-100">
                              <div className="min-w-0 flex-1">
                                <h4 className="font-serif font-semibold text-[#4A0E1C] text-xs truncate">{it.name}</h4>
                                <p className="text-[10px] text-neutral-400 font-mono mt-0.5">
                                  Size: {it.size} | Color: {it.color} | Qty: {it.quantity}
                                </p>
                              </div>
                              <span className="font-mono font-bold text-[#4A0E1C] self-center">₹{it.price.toLocaleString('en-IN')}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Billing Coordinates & shipping */}
                      <div className="bg-[#FCF9F2]/60 p-4 border border-[#EAD0A1]/60 rounded-lg space-y-3 h-fit">
                        <p className="text-[10px] uppercase text-neutral-400 font-bold border-b border-[#EAD0A1]/60 pb-1.5">Bill Summary</p>
                        
                        <div className="space-y-1.5 text-[11px]">
                          <div className="flex justify-between text-neutral-500">
                            <span>Subtotal</span>
                            <span className="font-mono">₹{order.subtotal.toLocaleString('en-IN')}</span>
                          </div>
                          {order.discountAmount > 0 && (
                            <div className="flex justify-between text-emerald-700 font-semibold">
                              <span>Promo Saving</span>
                              <span className="font-mono">- ₹{order.discountAmount.toLocaleString('en-IN')}</span>
                            </div>
                          )}
                          <div className="flex justify-between text-neutral-500">
                            <span>Insured Delivery</span>
                            <span className="font-mono">{order.shippingFee === 0 ? 'FREE' : `₹${order.shippingFee}`}</span>
                          </div>
                          <div className="border-t border-dashed border-[#EAD0A1] pt-2 flex justify-between font-bold text-[#4A0E1C]">
                            <span>Grand Total</span>
                            <span className="font-mono">₹{order.total.toLocaleString('en-IN')}</span>
                          </div>
                        </div>

                        {/* Courier Tracking */}
                        <div className="pt-2 border-t border-[#EAD0A1] text-[10px]">
                          <strong className="text-neutral-500 uppercase font-bold block">Delivery Tracker Code:</strong>
                          {order.trackingNumber ? (
                            <span className="bg-white border border-[#EAD0A1]/60 py-0.5 px-2 rounded font-mono font-bold text-[#4A0E1C] mt-1 block w-fit">
                              {order.trackingNumber}
                            </span>
                          ) : (
                            <span className="italic text-neutral-400 pt-0.5 block">Assigning custom loom pack...</span>
                          )}
                        </div>
                      </div>

                    </div>

                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-white border border-dashed border-[#EAD0A1] rounded-lg">
                <p className="text-neutral-400 italic">No past transactions found for your customer account.</p>
                <button onClick={() => setCurrentPage('shop')} className="bg-[#4A0E1C] text-[#EAD0A1] border border-[#EAD0A1] px-5 py-2 rounded text-[10px] uppercase font-bold mt-4">
                  Shop Handlooms
                </button>
              </div>
            )}

          </div>
        )}

        {/* ========================================== */}
        {/* VIEW 10: USER LOGIN / REGISTRATION FORMS */}
        {/* ========================================== */}
        {currentPage === 'login' && (
          <div className="max-w-md mx-auto bg-white border border-[#EAD0A1] rounded-2xl p-6 sm:p-8 space-y-6 shadow-md animate-fadeIn font-sans text-xs">
            
            <div className="text-center space-y-1.5">
              <h2 className="font-serif text-2xl text-[#4A0E1C] font-semibold tracking-wide">
                Boutique Lounge Login
              </h2>
              <p className="text-neutral-400">Welcome back. Enter your credentials to manage your bridal shopping bags.</p>
            </div>

            {loginError && (
              <p className="bg-red-50 border border-red-200 text-red-600 rounded p-3 font-semibold flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4" /> {loginError}
              </p>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4 text-neutral-600">
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Registered Email address</label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="customer@gmail.com"
                  className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800 focus:outline-none focus:border-[#4A0E1C]"
                />
              </div>

              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#4A0E1C] hover:bg-[#601224] text-[#EAD0A1] border border-[#EAD0A1] py-3 rounded text-xs font-bold uppercase tracking-widest cursor-pointer shadow-sm transition-colors"
              >
                Sign In to Lounge
              </button>
            </form>

            <div className="text-center pt-2 border-t border-neutral-100">
              <p className="text-neutral-400">
                Don't have an active client account?{' '}
                <button
                  onClick={() => setCurrentPage('register')}
                  className="text-[#4A0E1C] hover:underline font-bold"
                >
                  Create Account
                </button>
              </p>
            </div>

          </div>
        )}

        {currentPage === 'register' && (
          <div className="max-w-lg mx-auto bg-white border border-[#EAD0A1] rounded-2xl p-6 sm:p-8 space-y-6 shadow-md animate-fadeIn font-sans text-xs">
            
            <div className="text-center space-y-1.5">
              <h2 className="font-serif text-2xl text-[#4A0E1C] font-semibold tracking-wide">
                Register Elite Client Profile
              </h2>
              <p className="text-neutral-400">Establish a secure account to unlock customized AI styling and express delivery tracks.</p>
            </div>

            {regError && (
              <p className="bg-red-50 border border-red-200 text-red-600 rounded p-3 font-semibold flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4" /> {regError}
              </p>
            )}

            <form onSubmit={handleRegisterSubmit} className="space-y-4 text-neutral-600">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Radhika Prasad"
                    className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Contact Phone</label>
                  <input
                    type="tel"
                    required
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="10-digit mobile"
                    className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Email address</label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="radhika@gmail.com"
                    className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3"
                  />
                </div>
                <div>
                  <label className="block font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Lounge Password</label>
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Detailed Delivery Coordinates</label>
                <textarea
                  required
                  rows={2.5}
                  value={regAddress}
                  onChange={(e) => setRegAddress(e.target.value)}
                  placeholder="Door number, street name, city, state and pin code"
                  className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#4A0E1C] hover:bg-[#601224] text-[#EAD0A1] border border-[#EAD0A1] py-3 rounded text-xs font-bold uppercase tracking-widest cursor-pointer shadow-sm"
              >
                Create Account & Join Lounge
              </button>
            </form>

            <div className="text-center pt-2 border-t border-neutral-100">
              <p className="text-neutral-400">
                Already registered with us?{' '}
                <button
                  onClick={() => setCurrentPage('login')}
                  className="text-[#4A0E1C] hover:underline font-bold"
                >
                  Log In Here
                </button>
              </p>
            </div>

          </div>
        )}

        {/* ========================================== */}
        {/* VIEW 11: FULL-STACK ADMINISTRATOR PANEL */}
        {/* ========================================== */}
        {currentPage === 'admin' && currentUser?.role === UserRole.ADMIN && (
          <div className="animate-fadeIn">
            <AdminDashboard
              token={token || ''}
              products={products}
              onRefreshProducts={loadProducts}
              onSelectProduct={(id) => {
                setSelectedProductId(id);
                setCurrentPage('product-details');
              }}
            />
          </div>
        )}

        {/* ========================================== */}
        {/* VIEW 12: BOUTIQUE STAFF INVENTORY PANEL */}
        {/* ========================================== */}
        {currentPage === 'staff' && currentUser?.role === UserRole.STAFF && (
          <div className="animate-fadeIn">
            <StaffDashboard
              token={token || ''}
              products={products}
              onRefreshProducts={loadProducts}
            />
          </div>
        )}

      </main>

      {/* Main Premium Footer */}
      <Footer setCurrentPage={(page) => {
        setCurrentPage(page);
        setSelectedProductId(null);
      }} />

    </div>
  );
}
