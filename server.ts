import express from 'express';
import path from 'path';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';
import { dbManager } from './server/db';
import { UserRole, OrderStatus } from './src/types';
import { GoogleGenAI, Type } from '@google/genai';

// Initialize dotenv to read local env secrets
import dotenv from 'dotenv';
dotenv.config();

const app = express();
const PORT = 3000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Helper middleware to check for fake user-session auth via headers
// The header: "Authorization: Bearer <userId>"
const getAuthUser = (req: express.Request) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const userId = authHeader.split(' ')[1];
  const users = dbManager.getUsers();
  // Find the user by ID
  const db = dbManager; // reload state
  const found = users.find(u => u.id === userId);
  return found || null;
};

// ==========================================
// API ROUTES
// ==========================================

// 1. Authentication Routes
app.post('/api/auth/register', (req, res) => {
  const { name, email, password, role, phone, address } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email and password are required' });
  }
  try {
    const user = dbManager.registerUser(name, email, password, role || UserRole.CUSTOMER, phone, address);
    res.status(201).json({ message: 'User registered successfully', user });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  const user = dbManager.verifyUser(email, password);
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  res.json({ message: 'Login successful', user, token: user.id });
});

app.get('/api/auth/me', (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  res.json({ user });
});

app.put('/api/auth/profile', (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const { name, phone, address } = req.body;
  try {
    const updatedUser = dbManager.updateUserProfile(user.id, { name, phone, address });
    res.json({ message: 'Profile updated successfully', user: updatedUser });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// 2. Product Routes
app.get('/api/products', (req, res) => {
  let products = dbManager.getProducts();
  const { category, search, sort } = req.query;

  if (category && category !== 'All') {
    products = products.filter(p => p.category.toLowerCase() === (category as string).toLowerCase());
  }

  if (search) {
    const q = (search as string).toLowerCase();
    products = products.filter(p => 
      p.name.toLowerCase().includes(q) || 
      p.description.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  }

  if (sort) {
    if (sort === 'price-low') {
      products = [...products].sort((a, b) => {
        const pA = a.price * (1 - a.discount / 100);
        const pB = b.price * (1 - b.discount / 100);
        return pA - pB;
      });
    } else if (sort === 'price-high') {
      products = [...products].sort((a, b) => {
        const pA = a.price * (1 - a.discount / 100);
        const pB = b.price * (1 - b.discount / 100);
        return pB - pA;
      });
    } else if (sort === 'rating') {
      products = [...products].sort((a, b) => b.rating - a.rating);
    }
  }

  res.json({ products });
});

app.get('/api/products/:id', (req, res) => {
  const product = dbManager.getProductById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json({ product });
});

app.post('/api/products/:id/review', (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized. Please login to review products' });
  }
  const { rating, comment } = req.body;
  if (!rating || !comment) {
    return res.status(400).json({ error: 'Rating and comment are required' });
  }
  try {
    const updatedProduct = dbManager.addProductReview(req.params.id, user.id, user.name, Number(rating), comment);
    res.json({ message: 'Review added successfully', product: updatedProduct });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// 3. Cart Routes
app.get('/api/cart', (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  const cart = dbManager.getCart(user.id);
  res.json({ cart });
});

app.post('/api/cart/add', (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  const { productId, quantity, selectedSize, selectedColor } = req.body;
  if (!productId || !quantity || !selectedSize || !selectedColor) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  const cart = dbManager.addToCart(user.id, productId, Number(quantity), selectedSize, selectedColor);
  res.json({ message: 'Item added to cart', cart });
});

app.post('/api/cart/update', (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  const { productId, quantity, selectedSize, selectedColor } = req.body;
  const cart = dbManager.updateCartItem(user.id, productId, Number(quantity), selectedSize, selectedColor);
  res.json({ message: 'Cart item updated', cart });
});

app.post('/api/cart/remove', (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  const { productId, selectedSize, selectedColor } = req.body;
  const cart = dbManager.removeFromCart(user.id, productId, selectedSize, selectedColor);
  res.json({ message: 'Item removed from cart', cart });
});

app.post('/api/cart/clear', (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  const cart = dbManager.clearCart(user.id);
  res.json({ message: 'Cart cleared', cart });
});

// 4. Wishlist Routes
app.get('/api/wishlist', (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  const wishlist = dbManager.getWishlist(user.id);
  res.json({ wishlist });
});

app.post('/api/wishlist/toggle', (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  const { productId } = req.body;
  if (!productId) return res.status(400).json({ error: 'Product ID is required' });
  const wishlist = dbManager.toggleWishlist(user.id, productId);
  res.json({ message: 'Wishlist toggled', wishlist });
});

// 5. Coupon Route
app.post('/api/coupons/validate', (req, res) => {
  const { code, cartTotal } = req.body;
  if (!code || cartTotal === undefined) {
    return res.status(400).json({ error: 'Coupon code and cart total are required' });
  }
  const result = dbManager.validateCoupon(code, Number(cartTotal));
  res.json(result);
});

// 6. Order Routes
app.post('/api/orders', (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  
  const { 
    customerName, 
    customerPhone, 
    shippingAddress, 
    items, 
    subtotal, 
    discountAmount, 
    shippingFee, 
    total, 
    paymentMethod,
    couponCode 
  } = req.body;

  if (!customerName || !customerPhone || !shippingAddress || !items || items.length === 0) {
    return res.status(400).json({ error: 'Missing shipping details or order items' });
  }

  try {
    const order = dbManager.createOrder({
      userId: user.id,
      customerName,
      customerEmail: user.email,
      customerPhone,
      shippingAddress,
      items,
      subtotal: Number(subtotal),
      discountAmount: Number(discountAmount),
      shippingFee: Number(shippingFee),
      total: Number(total),
      paymentMethod,
      paymentStatus: paymentMethod === 'Online' ? 'Paid' : 'Pending',
      couponCode
    });

    // Clear cart after successful order
    dbManager.clearCart(user.id);

    res.status(201).json({ message: 'Order placed successfully', order });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/orders', (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  if (user.role === UserRole.ADMIN || user.role === UserRole.STAFF) {
    // Admins and Staff get ALL orders
    return res.json({ orders: dbManager.getOrders() });
  } else {
    // Customers only get their own orders
    return res.json({ orders: dbManager.getUserOrders(user.id) });
  }
});

app.post('/api/orders/:id/status', (req, res) => {
  const user = getAuthUser(req);
  if (!user || (user.role !== UserRole.ADMIN && user.role !== UserRole.STAFF)) {
    return res.status(403).json({ error: 'Forbidden. Admin or Staff privileges required' });
  }
  const { status, trackingNumber } = req.body;
  if (!status) return res.status(400).json({ error: 'Status is required' });
  
  try {
    const updatedOrder = dbManager.updateOrderStatus(req.params.id, status as OrderStatus, trackingNumber);
    res.json({ message: 'Order status updated successfully', order: updatedOrder });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// 7. Customer Inquiries (Contact Form)
app.post('/api/contact', (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  if (!name || !email || !phone || !subject || !message) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  const inquiry = dbManager.submitInquiry({ name, email, phone, subject, message });
  res.status(201).json({ message: 'Inquiry submitted successfully! Our fashion consultants will contact you shortly.', inquiry });
});

app.get('/api/inquiries', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== UserRole.ADMIN) {
    return res.status(403).json({ error: 'Forbidden. Admin access required.' });
  }
  res.json({ inquiries: dbManager.getInquiries() });
});

app.post('/api/inquiries/:id/resolve', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== UserRole.ADMIN) {
    return res.status(403).json({ error: 'Forbidden. Admin access required.' });
  }
  const inquiry = dbManager.resolveInquiry(req.params.id);
  if (!inquiry) return res.status(404).json({ error: 'Inquiry not found' });
  res.json({ message: 'Inquiry marked as resolved', inquiry });
});

// 8. Admin Products CRUD Operations
app.post('/api/admin/products', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== UserRole.ADMIN) {
    return res.status(403).json({ error: 'Forbidden. Admin privileges required' });
  }
  const { name, description, price, discount, sizes, colors, images, category, stock, isNewArrival, isBestSeller, isTrending } = req.body;
  if (!name || !description || price === undefined || !category || stock === undefined) {
    return res.status(400).json({ error: 'Name, description, price, category, and stock are required' });
  }
  try {
    const product = dbManager.addProduct({
      name,
      description,
      price: Number(price),
      discount: Number(discount || 0),
      sizes: sizes || ['Free Size'],
      colors: colors || ['Default'],
      images: images || ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800'],
      category,
      stock: Number(stock),
      isNewArrival: !!isNewArrival,
      isBestSeller: !!isBestSeller,
      isTrending: !!isTrending
    });
    res.status(201).json({ message: 'Product added successfully', product });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.put('/api/admin/products/:id', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== UserRole.ADMIN) {
    return res.status(403).json({ error: 'Forbidden. Admin privileges required' });
  }
  try {
    const updated = dbManager.editProduct(req.params.id, req.body);
    res.json({ message: 'Product updated successfully', product: updated });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.delete('/api/admin/products/:id', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== UserRole.ADMIN) {
    return res.status(403).json({ error: 'Forbidden. Admin privileges required' });
  }
  try {
    dbManager.deleteProduct(req.params.id);
    res.json({ message: 'Product deleted successfully', id: req.params.id });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// 9. Admin Dashboards Analytics & Reports
app.get('/api/analytics', (req, res) => {
  const user = getAuthUser(req);
  if (!user || (user.role !== UserRole.ADMIN && user.role !== UserRole.STAFF)) {
    return res.status(403).json({ error: 'Forbidden. Admin or Staff access required.' });
  }
  const stats = dbManager.getDashboardStats();
  res.json({ stats });
});

app.get('/api/admin/customers', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== UserRole.ADMIN) {
    return res.status(403).json({ error: 'Forbidden. Admin access required' });
  }
  const customers = dbManager.getUsers();
  res.json({ customers });
});


// 10. AI Fashion Stylist Recommendations Route (Using @google/genai server-side!)
let aiClient: GoogleGenAI | null = null;
const getAIClient = (): GoogleGenAI => {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY environment variable is missing.');
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
};

app.post('/api/recommendations', async (req, res) => {
  const { preferences, wishlistProductIds, budget } = req.body;
  
  // Format details
  const prefText = preferences || 'elegant festival silk saree';
  const budgetText = budget ? `₹${budget}` : 'Any range';
  
  // Load products list for Gemini to match IDs
  const products = dbManager.getProducts();
  const catalogContext = products.map(p => ({
    id: p.id,
    name: p.name,
    category: p.category,
    price: p.price * (1 - p.discount/100),
    description: p.description.substring(0, 150) + '...'
  }));

  try {
    const ai = getAIClient();
    
    const prompt = `
      You are "Eleganza AI Stylist", a world-class fashion advisor and royal wardrobe designer at Coimbatore's luxury Eleganza Boutique.
      
      Customer Preferences: "${prefText}"
      Customer Budget: ${budgetText}
      Current Wishlist IDs: ${JSON.stringify(wishlistProductIds || [])}
      
      Here is our premium product catalog:
      ${JSON.stringify(catalogContext)}
      
      Provide bespoke, professional, high-end fashion styling recommendations for this customer.
      Recommend 1 to 3 specific products from our catalog that fit their preference and style.
      
      Return your recommendation ONLY as a structured JSON object with the following fields:
      - stylingAdvice: A detailed, highly customized premium advisory paragraph (around 4-5 sentences) with drape ideas, matching accessories, jewelry pairings (e.g., antique gold, Kundan, pearl), and blouse neckline advice.
      - recommendedProductIds: Array of product IDs chosen from our catalog.
      - colorPaletteSuggestion: Array of colors suggested (e.g., ["Royal Maroon", "Champagne Gold"])
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            stylingAdvice: { type: Type.STRING },
            recommendedProductIds: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            colorPaletteSuggestion: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ['stylingAdvice', 'recommendedProductIds', 'colorPaletteSuggestion']
        }
      }
    });

    const parsedResponse = JSON.parse(response.text || '{}');
    res.json(parsedResponse);

  } catch (error: any) {
    console.error('Gemini AI recommendation failed:', error.message);
    
    // Fallback dynamic curated response if GEMINI_API_KEY is missing/unconfigured
    const matchingProducts = products
      .filter(p => 
        p.category.toLowerCase().includes('saree') || 
        p.name.toLowerCase().includes('saree')
      )
      .slice(0, 2)
      .map(p => p.id);

    const fallbackResponse = {
      stylingAdvice: `[PRE-CURATED REPRIEVE] For a regal and elegant appearance, we recommend draping heavy pure silk sarees in rich hues such as deep royal maroon or Kanchipuram crimson gold. Pair this draping with traditional heavy temple jewelry or Kundan accessories. A high-collar designer neck blouse with gold zari embroidery on sleeves will elevate this look for a premium heritage feel.`,
      recommendedProductIds: matchingProducts.length > 0 ? matchingProducts : ['prod_1', 'prod_2'],
      colorPaletteSuggestion: ['Royal Gold', 'Deep Maroon', 'Antique Zari', 'Champagne Ivory'],
      isDemoFallback: !process.env.GEMINI_API_KEY
    };
    
    res.json(fallbackResponse);
  }
});


// ==========================================
// STATIC ASSETS & VITE INTEGRATION
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    // In development mode, load Vite as standard middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // In production mode, serve compiled dist folder
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Eleganza Fashion Server running at http://localhost:${PORT}`);
  });
}

startServer();
