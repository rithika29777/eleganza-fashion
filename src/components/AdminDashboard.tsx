/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, CheckCircle, RefreshCw, BarChart, Users, Package, ShoppingCart, DollarSign, MessageSquare } from 'lucide-react';
import { Product, DashboardStats, User, UserRole, Order, OrderStatus } from '../types';

interface AdminDashboardProps {
  token: string;
  onSelectProduct: (productId: string) => void;
  products: Product[];
  onRefreshProducts: () => void;
}

export default function AdminDashboard({ token, onSelectProduct, products, onRefreshProducts }: AdminDashboardProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [customers, setCustomers] = useState<User[]>([]);
  const [activeTab, setActiveTab] = useState<'stats' | 'products' | 'customers' | 'inquiries'>('stats');
  
  // Products Admin state
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // Product Form states
  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pDiscount, setPDiscount] = useState('');
  const [pStock, setPStock] = useState('');
  const [pCategory, setPCategory] = useState('Sarees');
  const [pSizes, setPSizes] = useState('Free Size');
  const [pColors, setPColors] = useState('Maroon & Gold');
  const [pImages, setPImages] = useState('');
  const [isNew, setIsNew] = useState(false);
  const [isBest, setIsBest] = useState(false);
  const [isTrend, setIsTrend] = useState(false);

  // Staff promotion state
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');

  // inquiries state
  const [inquiries, setInquiries] = useState<any[]>([]);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/analytics', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.stats) setStats(data.stats);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchCustomers = async () => {
    try {
      const res = await fetch('/api/admin/customers', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.customers) setCustomers(data.customers);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchInquiries = async () => {
    try {
      const res = await fetch('/api/inquiries', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.inquiries) setInquiries(data.inquiries);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchCustomers();
    fetchInquiries();
  }, [token, products]);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: pName,
      description: pDesc,
      price: Number(pPrice),
      discount: Number(pDiscount || 0),
      stock: Number(pStock),
      category: pCategory,
      sizes: pSizes.split(',').map(s => s.trim()),
      colors: pColors.split(',').map(c => c.trim()),
      images: pImages ? pImages.split(',').map(i => i.trim()) : undefined,
      isNewArrival: isNew,
      isBestSeller: isBest,
      isTrending: isTrend
    };

    try {
      const endpoint = editingProduct ? `/api/admin/products/${editingProduct.id}` : '/api/admin/products';
      const method = editingProduct ? 'PUT' : 'POST';
      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setIsAddingProduct(false);
        setEditingProduct(null);
        resetForm();
        onRefreshProducts();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditClick = (p: Product) => {
    setEditingProduct(p);
    setPName(p.name);
    setPDesc(p.description);
    setPPrice(String(p.price));
    setPDiscount(String(p.discount));
    setPStock(String(p.stock));
    setPCategory(p.category);
    setPSizes(p.sizes.join(', '));
    setPColors(p.colors.join(', '));
    setPImages(p.images.join(', '));
    setIsNew(!!p.isNewArrival);
    setIsBest(!!p.isBestSeller);
    setIsTrend(!!p.isTrending);
    setIsAddingProduct(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this exquisite product?')) return;
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        onRefreshProducts();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName || !staffEmail || !staffPassword) return;
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: staffName,
          email: staffEmail,
          password: staffPassword,
          role: UserRole.STAFF
        })
      });
      if (res.ok) {
        alert('Staff account registered successfully!');
        setStaffName('');
        setStaffEmail('');
        setStaffPassword('');
        fetchCustomers();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleResolveInquiry = async (id: string) => {
    try {
      const res = await fetch(`/api/inquiries/${id}/resolve`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchInquiries();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const resetForm = () => {
    setPName('');
    setPDesc('');
    setPPrice('');
    setPDiscount('');
    setPStock('');
    setPCategory('Sarees');
    setPSizes('Free Size');
    setPColors('Maroon & Gold');
    setPImages('');
    setIsNew(false);
    setIsBest(false);
    setIsTrend(false);
    setEditingProduct(null);
  };

  if (!stats) {
    return (
      <div className="text-center py-24 font-sans text-neutral-500">
        <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-2 text-[#4A0E1C]" />
        Loading royal dashboard analytics...
      </div>
    );
  }

  return (
    <div className="space-y-8 font-sans">
      
      {/* Title & Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#EAD0A1]/60 pb-5 gap-4">
        <div>
          <h2 className="font-serif text-2xl text-[#4A0E1C] font-semibold tracking-wide">
            Royal Admin Console
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Overviewing catalogs, sales matrices, staff accounts, and boutique inquiries.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex flex-wrap gap-2 text-xs">
          {[
            { id: 'stats', label: 'Dashboard Stats', icon: <BarChart className="h-3.5 w-3.5" /> },
            { id: 'products', label: 'Manage Catalog', icon: <Package className="h-3.5 w-3.5" /> },
            { id: 'customers', label: 'Boutique Staff & Users', icon: <Users className="h-3.5 w-3.5" /> },
            { id: 'inquiries', label: 'Customer Inquiries', icon: <MessageSquare className="h-3.5 w-3.5" /> },
          ].map(tab => (
            <button
              id={`admin-tab-${tab.id}`}
              key={tab.id}
              onClick={() => { setActiveTab(tab.id as any); setIsAddingProduct(false); }}
              className={`flex items-center gap-1.5 py-2 px-3.5 rounded border ${
                activeTab === tab.id
                  ? 'bg-[#4A0E1C] text-[#EAD0A1] border-[#4A0E1C]'
                  : 'bg-white text-neutral-600 border-[#EAD0A1]/60 hover:border-[#4A0E1C]'
              } font-medium transition-all cursor-pointer`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: DASHBOARD STATS */}
      {activeTab === 'stats' && (
        <div className="space-y-8">
          
          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Metric 1 */}
            <div className="bg-white border border-[#EAD0A1] rounded-lg p-5 flex items-center justify-between shadow-xs">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold mb-1">
                  Active Customers
                </p>
                <h4 className="text-2xl font-bold text-[#4A0E1C] font-mono">
                  {stats.totalUsers}
                </h4>
              </div>
              <div className="bg-[#4A0E1C]/5 text-[#4A0E1C] p-3 rounded-full">
                <Users className="h-5 w-5" />
              </div>
            </div>

            {/* Metric 2 */}
            <div className="bg-white border border-[#EAD0A1] rounded-lg p-5 flex items-center justify-between shadow-xs">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold mb-1">
                  Couture Products
                </p>
                <h4 className="text-2xl font-bold text-[#4A0E1C] font-mono">
                  {stats.totalProducts}
                </h4>
              </div>
              <div className="bg-[#4A0E1C]/5 text-[#4A0E1C] p-3 rounded-full">
                <Package className="h-5 w-5" />
              </div>
            </div>

            {/* Metric 3 */}
            <div className="bg-white border border-[#EAD0A1] rounded-lg p-5 flex items-center justify-between shadow-xs">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold mb-1">
                  Total Orders
                </p>
                <h4 className="text-2xl font-bold text-[#4A0E1C] font-mono">
                  {stats.totalOrders}
                </h4>
              </div>
              <div className="bg-[#4A0E1C]/5 text-[#4A0E1C] p-3 rounded-full">
                <ShoppingCart className="h-5 w-5" />
              </div>
            </div>

            {/* Metric 4 */}
            <div className="bg-white border border-[#EAD0A1] rounded-lg p-5 flex items-center justify-between shadow-xs">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold mb-1">
                  Total Revenue
                </p>
                <h4 className="text-2xl font-bold text-emerald-700 font-mono">
                  ₹{stats.totalRevenue.toLocaleString('en-IN')}
                </h4>
              </div>
              <div className="bg-emerald-50 text-emerald-700 p-3 rounded-full">
                <DollarSign className="h-5 w-5" />
              </div>
            </div>

          </div>

          {/* Visual SVG Graphs & Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* SVG Chart 1: Sales Monthly Growth */}
            <div className="bg-white border border-[#EAD0A1] rounded-lg p-5 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-serif font-semibold text-[#4A0E1C] tracking-wide mb-1">
                  Monthly Boutique Sales Trends
                </h3>
                <p className="text-[10px] text-neutral-400 font-sans mb-6">
                  Aggregate billing volume over current financial periods (₹)
                </p>
              </div>

              {/* HTML5 / SVG Bar graph */}
              <div className="h-52 w-full pt-4">
                <div className="flex h-40 items-end justify-between border-b border-neutral-100 pb-2">
                  {stats.monthlyRevenue.map((item, idx) => {
                    // Normalize bar height, max scale roughly 4,50,000
                    const heightPercent = Math.min(100, Math.max(10, (item.sales / 450000) * 100));
                    return (
                      <div key={idx} className="flex flex-col items-center flex-1 group relative">
                        {/* Hover Tooltip */}
                        <span className="absolute -top-7 text-[9px] font-bold font-mono bg-neutral-900 text-white rounded px-1.5 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20">
                          ₹{item.sales.toLocaleString('en-IN')}
                        </span>
                        
                        <div
                          style={{ height: `${heightPercent}%` }}
                          className="w-8 sm:w-10 bg-[#4A0E1C] hover:bg-[#C5A059] rounded-t transition-all duration-500"
                        />
                        <span className="text-[10px] font-sans text-neutral-500 mt-2 font-medium">
                          {item.month}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* SVG Chart 2: Category Distribution */}
            <div className="bg-white border border-[#EAD0A1] rounded-lg p-5 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-serif font-semibold text-[#4A0E1C] tracking-wide mb-1">
                  Category Inventory Split
                </h3>
                <p className="text-[10px] text-neutral-400 font-sans mb-6">
                  Allocation of garments across major catalog collections (items count)
                </p>
              </div>

              {/* Horizontal Split visual bars */}
              <div className="space-y-3.5 py-2">
                {stats.categoryDistribution.map((cat, idx) => {
                  const maxVal = Math.max(...stats.categoryDistribution.map(c => c.value), 1);
                  const widthPercent = (cat.value / maxVal) * 100;
                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs text-neutral-600">
                        <span className="font-medium">{cat.name}</span>
                        <span className="font-bold font-mono text-[#4A0E1C]">{cat.value} pcs</span>
                      </div>
                      <div className="h-2 bg-neutral-100 rounded-full overflow-hidden">
                        <div
                          style={{ width: `${widthPercent}%` }}
                          className="h-full bg-gradient-to-r from-[#4A0E1C] to-[#C5A059]"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Table: Recent Order activities */}
          <div className="bg-white border border-[#EAD0A1] rounded-lg p-5 shadow-xs">
            <h3 className="text-sm font-serif font-semibold text-[#4A0E1C] tracking-wide mb-4">
              Recent Customer Transactions
            </h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-neutral-600">
                <thead className="bg-[#FCF9F2] text-[#4A0E1C] font-semibold font-sans border-b border-[#EAD0A1]">
                  <tr>
                    <th className="p-3">Order ID</th>
                    <th className="p-3">Customer</th>
                    <th className="p-3">Method</th>
                    <th className="p-3">Total Cost</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Placed Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 font-sans">
                  {stats.recentOrders.map(order => (
                    <tr key={order.id} className="hover:bg-neutral-50/50">
                      <td className="p-3 font-mono font-bold text-[#4A0E1C]">{order.id}</td>
                      <td className="p-3 font-medium">{order.customerName}</td>
                      <td className="p-3">{order.paymentMethod}</td>
                      <td className="p-3 font-mono font-medium">₹{order.total.toLocaleString('en-IN')}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          order.status === OrderStatus.DELIVERED ? 'bg-emerald-50 text-emerald-700' :
                          order.status === OrderStatus.PROCESSING ? 'bg-indigo-50 text-indigo-700' :
                          order.status === OrderStatus.SHIPPED ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="p-3 text-neutral-400">{new Date(order.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: CATALOG MANAGEMENT */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          
          {/* Header Actions */}
          <div className="flex justify-between items-center bg-[#FCF9F2] p-4 rounded border border-[#EAD0A1]/60">
            <h3 className="text-sm font-serif font-semibold text-[#4A0E1C] tracking-wide">
              Catalog Master Records ({products.length} Items)
            </h3>
            {!isAddingProduct && (
              <button
                id="add-product-btn"
                onClick={() => { resetForm(); setIsAddingProduct(true); }}
                className="bg-[#4A0E1C] hover:bg-[#601224] text-[#EAD0A1] py-2 px-4 rounded text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Plus className="h-4 w-4" /> Add New Design
              </button>
            )}
          </div>

          {/* Catalog Entry / Edit Form */}
          {isAddingProduct && (
            <form onSubmit={handleCreateProduct} className="bg-white border border-[#EAD0A1] rounded-lg p-6 space-y-6">
              <h4 className="font-serif text-base text-[#4A0E1C] font-semibold border-b border-neutral-100 pb-2">
                {editingProduct ? `Edit Style Design: ${editingProduct.name}` : 'Introduce a New High-End Couture Design'}
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-neutral-600">
                {/* Title */}
                <div className="md:col-span-2">
                  <label className="block font-bold mb-1.5 uppercase text-neutral-500 tracking-wider">Garment Product Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Mayur Royal Kanchipuram Silk Saree"
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800 focus:outline-none focus:border-[#4A0E1C]"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block font-bold mb-1.5 uppercase text-neutral-500 tracking-wider">Category Category</label>
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value)}
                    className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800 focus:outline-none"
                  >
                    {['Sarees', 'Bridal Sarees', 'Silk Sarees', 'Designer Sarees', 'Lehengas', 'Bridal Wear', 'Party Wear', 'Ethnic Wear', 'Festival Collections'].map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Description */}
                <div className="md:col-span-3">
                  <label className="block font-bold mb-1.5 uppercase text-neutral-500 tracking-wider">Luxury Description</label>
                  <textarea
                    required
                    placeholder="Elaborate on weaving materials, borders, embroidery styles, blouse contents, styling matches etc."
                    rows={4}
                    value={pDesc}
                    onChange={(e) => setPDesc(e.target.value)}
                    className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800 focus:outline-none focus:border-[#4A0E1C]"
                  />
                </div>

                {/* Price */}
                <div>
                  <label className="block font-bold mb-1.5 uppercase text-neutral-500 tracking-wider">Base Price (INR)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 25000"
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800 focus:outline-none"
                  />
                </div>

                {/* Discount */}
                <div>
                  <label className="block font-bold mb-1.5 uppercase text-neutral-500 tracking-wider">Boutique Discount (%)</label>
                  <input
                    type="number"
                    placeholder="e.g. 10"
                    value={pDiscount}
                    onChange={(e) => setPDiscount(e.target.value)}
                    className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800 focus:outline-none"
                  />
                </div>

                {/* Stock */}
                <div>
                  <label className="block font-bold mb-1.5 uppercase text-neutral-500 tracking-wider">Inventory Stock Units</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 10"
                    value={pStock}
                    onChange={(e) => setPStock(e.target.value)}
                    className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800 focus:outline-none"
                  />
                </div>

                {/* Sizes */}
                <div>
                  <label className="block font-bold mb-1.5 uppercase text-neutral-500 tracking-wider">Available Sizes (Comma Sep)</label>
                  <input
                    type="text"
                    value={pSizes}
                    onChange={(e) => setPSizes(e.target.value)}
                    className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800"
                  />
                </div>

                {/* Colors */}
                <div>
                  <label className="block font-bold mb-1.5 uppercase text-neutral-500 tracking-wider">Authentic Colors (Comma Sep)</label>
                  <input
                    type="text"
                    value={pColors}
                    onChange={(e) => setPColors(e.target.value)}
                    className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800"
                  />
                </div>

                {/* Images */}
                <div>
                  <label className="block font-bold mb-1.5 uppercase text-neutral-500 tracking-wider">Image CDN Links (Comma Sep)</label>
                  <input
                    type="text"
                    placeholder="Leave blank for luxurious fallback image"
                    value={pImages}
                    onChange={(e) => setPImages(e.target.value)}
                    className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800"
                  />
                </div>

                {/* Highlight Checkboxes */}
                <div className="md:col-span-3 flex flex-wrap gap-6 pt-2">
                  <label className="flex items-center gap-2 font-semibold text-[#4A0E1C] uppercase tracking-wider cursor-pointer">
                    <input type="checkbox" checked={isNew} onChange={() => setIsNew(!isNew)} className="accent-[#4A0E1C] h-4 w-4" />
                    <span>New Arrival Highlight</span>
                  </label>
                  <label className="flex items-center gap-2 font-semibold text-[#4A0E1C] uppercase tracking-wider cursor-pointer">
                    <input type="checkbox" checked={isBest} onChange={() => setIsBest(!isBest)} className="accent-[#4A0E1C] h-4 w-4" />
                    <span>Bestseller Banner</span>
                  </label>
                  <label className="flex items-center gap-2 font-semibold text-[#4A0E1C] uppercase tracking-wider cursor-pointer">
                    <input type="checkbox" checked={isTrend} onChange={() => setIsTrend(!isTrend)} className="accent-[#4A0E1C] h-4 w-4" />
                    <span>Trending Couture List</span>
                  </label>
                </div>

              </div>

              {/* Form Buttons */}
              <div className="flex justify-end gap-3 border-t border-neutral-100 pt-4 text-xs">
                <button
                  type="button"
                  onClick={() => { setIsAddingProduct(false); resetForm(); }}
                  className="py-2.5 px-5 rounded border border-neutral-300 hover:bg-neutral-50 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#4A0E1C] hover:bg-[#601224] text-[#EAD0A1] border border-[#EAD0A1] py-2.5 px-6 rounded font-semibold uppercase tracking-wider cursor-pointer shadow-sm"
                >
                  {editingProduct ? 'Update Design Shape' : 'Confirm & Save Design'}
                </button>
              </div>
            </form>
          )}

          {/* Interactive Catalog List Table */}
          <div className="bg-white border border-[#EAD0A1]/60 rounded-lg overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-neutral-600">
                <thead className="bg-[#FCF9F2] text-[#4A0E1C] border-b border-[#EAD0A1]/60 font-sans font-semibold">
                  <tr>
                    <th className="p-3">Garment Detail</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Base Price</th>
                    <th className="p-3">Dis%</th>
                    <th className="p-3">In Stock</th>
                    <th className="p-3">Rating</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 font-sans">
                  {products.map(p => (
                    <tr key={p.id} className="hover:bg-neutral-50/50">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.images[0]}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="h-10 w-8 object-cover rounded border"
                          />
                          <div>
                            <p onClick={() => onSelectProduct(p.id)} className="font-bold text-[#4A0E1C] hover:underline cursor-pointer">{p.name}</p>
                            <p className="text-[10px] text-neutral-400 font-mono">ID: {p.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3 font-medium">{p.category}</td>
                      <td className="p-3 font-mono font-medium">₹{p.price.toLocaleString('en-IN')}</td>
                      <td className="p-3 font-mono text-neutral-500">{p.discount}%</td>
                      <td className="p-3 font-mono">
                        <span className={`font-bold ${p.stock <= 3 ? 'text-amber-600' : 'text-neutral-700'}`}>{p.stock} units</span>
                      </td>
                      <td className="p-3 font-mono">★ {p.rating}</td>
                      <td className="p-3 text-right space-x-2">
                        <button
                          onClick={() => handleEditClick(p)}
                          className="p-1.5 text-neutral-500 hover:text-[#4A0E1C] hover:bg-neutral-100 rounded"
                          title="Edit Product details"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          className="p-1.5 text-neutral-500 hover:text-red-600 hover:bg-neutral-100 rounded"
                          title="Delete Product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* TAB 3: STAFF & CUSTOMERS MANAGEMENT */}
      {activeTab === 'customers' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Promoted Staff Account Registration Panel */}
          <div className="bg-white border border-[#EAD0A1] rounded-lg p-5 shadow-xs h-fit">
            <h3 className="text-sm font-serif font-semibold text-[#4A0E1C] tracking-wide border-b border-neutral-100 pb-2.5 mb-4">
              Register New Boutique Staff
            </h3>
            <form onSubmit={handleCreateStaff} className="space-y-4 text-xs text-neutral-600">
              <div>
                <label className="block font-bold mb-1">Staff Member Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Radhika Iyer"
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Staff Corporate Email</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. radhika@eleganza.com"
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                  className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Access Password</label>
                <input
                  type="password"
                  required
                  placeholder="Password (min 6 chars)"
                  value={staffPassword}
                  onChange={(e) => setStaffPassword(e.target.value)}
                  className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#4A0E1C] hover:bg-[#601224] text-[#EAD0A1] py-2.5 px-4 rounded text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                Create Staff Account
              </button>
            </form>
          </div>

          {/* User database Table */}
          <div className="bg-white border border-[#EAD0A1] rounded-lg p-5 shadow-xs lg:col-span-2">
            <h3 className="text-sm font-serif font-semibold text-[#4A0E1C] tracking-wide mb-4">
              Registered Accounts & Credentials
            </h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-neutral-600">
                <thead className="bg-[#FCF9F2] text-[#4A0E1C] font-semibold border-b border-[#EAD0A1]/60">
                  <tr>
                    <th className="p-2.5">Name</th>
                    <th className="p-2.5">Email</th>
                    <th className="p-2.5">Boutique Role</th>
                    <th className="p-2.5">Joined On</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 font-sans">
                  {customers.map(c => (
                    <tr key={c.id} className="hover:bg-neutral-50/50">
                      <td className="p-2.5 font-medium text-[#4A0E1C]">{c.name}</td>
                      <td className="p-2.5 truncate max-w-[150px]">{c.email}</td>
                      <td className="p-2.5">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                          c.role === UserRole.ADMIN ? 'bg-purple-100 text-purple-700' :
                          c.role === UserRole.STAFF ? 'bg-[#4A0E1C]/10 text-[#4A0E1C]' : 'bg-neutral-100 text-neutral-700'
                        }`}>
                          {c.role}
                        </span>
                      </td>
                      <td className="p-2.5 text-neutral-400">{new Date(c.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* TAB 4: CUSTOMER INQUIRIES */}
      {activeTab === 'inquiries' && (
        <div className="bg-white border border-[#EAD0A1] rounded-lg p-5 shadow-xs">
          <h3 className="text-sm font-serif font-semibold text-[#4A0E1C] tracking-wide mb-4">
            Boutique Consulting Inquiries
          </h3>

          {inquiries.length > 0 ? (
            <div className="space-y-4">
              {inquiries.map((inq: any) => (
                <div key={inq.id} className="border border-[#EAD0A1]/60 rounded-md p-4 bg-[#FCF9F2]/30 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-2">
                    <div>
                      <h4 className="font-serif text-sm font-semibold text-[#4A0E1C]">{inq.subject}</h4>
                      <p className="text-[10px] text-neutral-400 mt-0.5 font-sans">
                        Submitted by: <strong className="text-neutral-600">{inq.name}</strong> ({inq.email}) | Phone: {inq.phone}
                      </p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      inq.status === 'Resolved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {inq.status}
                    </span>
                  </div>
                  <p className="text-neutral-700 font-sans leading-relaxed italic">
                    "{inq.message}"
                  </p>
                  
                  {inq.status === 'Open' && (
                    <div className="flex justify-end pt-1">
                      <button
                        onClick={() => handleResolveInquiry(inq.id)}
                        className="inline-flex items-center gap-1 text-[#25D366] hover:underline font-bold font-sans cursor-pointer"
                      >
                        <CheckCircle className="h-4 w-4" /> Mark As Responded & Resolved
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-neutral-500 text-xs">
              No pending boutique consultations currently on record.
            </div>
          )}
        </div>
      )}

    </div>
  );
}
