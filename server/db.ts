import fs from 'fs';
import path from 'path';
import { User, Product, Order, Coupon, Inquiry, UserRole, OrderStatus, DashboardStats } from '../src/types';

const DB_DIR = path.join(process.cwd(), 'server', 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

// Initial seed data
const DEFAULT_COUPONS: Coupon[] = [
  { code: 'ROYAL10', discountType: 'percentage', value: 10, minOrderValue: 5000, isActive: true },
  { code: 'GOLD20', discountType: 'percentage', value: 20, minOrderValue: 15000, isActive: true },
  { code: 'ELEGANZA5000', discountType: 'fixed', value: 5000, minOrderValue: 30000, isActive: true },
  { code: 'FESTIVE15', discountType: 'percentage', value: 15, minOrderValue: 10000, isActive: true },
];

const DEFAULT_PRODUCTS = [
  {
    id: 'prod_1',
    name: 'Shahi Guldasta Kanchipuram Saree',
    description: 'Exquisite hand-woven pure Kanchipuram silk saree featuring heavy gold zari borders and an elaborate maroon pallu depicting royal floral bouquets. Highly curated for the elite Indian bride. Set includes unstitched premium blouse fabric with matching hand-embroidered sleeve motifs.',
    price: 48000,
    discount: 10,
    rating: 4.9,
    reviewsCount: 3,
    sizes: ['Free Size'],
    colors: ['Royal Maroon & Gold', 'Crimson Red', 'Antique Crimson'],
    images: ['/src/assets/images/eleganza_bridal_saree_showcase_1783065904243.jpg', 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800'],
    category: 'Bridal Sarees',
    stock: 5,
    isNewArrival: true,
    isBestSeller: true,
    isTrending: true,
    reviews: [
      { id: 'rev_1', userId: 'cust_2', userName: 'Aarti Krishnan', rating: 5, comment: 'Absolutely stunning! The gold embroidery and silk texture are of incredibly high quality. Worth every rupee.', createdAt: '2026-06-15T10:30:00Z' },
      { id: 'rev_2', userId: 'cust_3', userName: 'Meera Iyer', rating: 5, comment: 'Draped this for my engagement, got endless compliments. Eleganza is indeed premium.', createdAt: '2026-06-20T14:15:00Z' }
    ]
  },
  {
    id: 'prod_2',
    name: 'Mayur Pallav Pure Banarasi Saree',
    description: 'Luxurious pure Banarasi georgette silk saree in deep wine red, featuring authentic antique gold zari jaal work showcasing hand-woven peacock (Mayur) motifs across the fabric. A timeless masterpiece that blends heritage with modern luxury.',
    price: 29500,
    discount: 15,
    rating: 4.8,
    reviewsCount: 1,
    sizes: ['Free Size'],
    colors: ['Wine Red', 'Emerald Green', 'Royal Blue'],
    images: ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800'],
    category: 'Silk Sarees',
    stock: 8,
    isBestSeller: true,
    reviews: [
      { id: 'rev_3', userId: 'cust_4', userName: 'Divya Nair', rating: 4, comment: 'Beautiful heavy saree. Perfect for close family weddings.', createdAt: '2026-06-10T09:45:00Z' }
    ]
  },
  {
    id: 'prod_3',
    name: 'Gulab Bari Royal Maroon Lehenga',
    description: 'Breathtaking bridal lehenga in rich velvet and heavy raw silk. Handcrafted with gold dabka and zardozi embroidery forming beautiful floral fields (Gulab Bari). Designed with comfortable soft satin lining, double sheer organza dupattas, and detailed hand-sewn tassels.',
    price: 89000,
    discount: 12,
    rating: 5.0,
    reviewsCount: 2,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Royal Maroon', 'Deep Crimson'],
    images: ['https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=800', 'https://images.unsplash.com/photo-1605721911519-3dfeb3be25e7?auto=format&fit=crop&q=80&w=800'],
    category: 'Lehengas',
    stock: 3,
    isTrending: true,
    reviews: [
      { id: 'rev_4', userId: 'cust_5', userName: 'Ritu Sen', rating: 5, comment: 'The craftsmanship on this lehenga is otherworldly. Extremely heavy and royal looking.', createdAt: '2026-06-25T11:00:00Z' }
    ]
  },
  {
    id: 'prod_4',
    name: 'Devsena Temple Border Silk Saree',
    description: 'Drape yourself in south Indian royalty. Made from pure Kanchipuram mulberry silk, this beautiful magenta saree features thick antique gold tissue temple borders, dynamic check motifs, and a gorgeous geometric zari pallu.',
    price: 19800,
    discount: 5,
    rating: 4.7,
    reviewsCount: 1,
    sizes: ['Free Size'],
    colors: ['Magenta & Gold', 'Teal & Gold'],
    images: ['https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&q=80&w=800'],
    category: 'Silk Sarees',
    stock: 12,
    isNewArrival: true,
    reviews: []
  },
  {
    id: 'prod_5',
    name: 'Noor Jahan Ivory Lehenga Set',
    description: 'Exquisite ivory georgette bridal lehenga embellished with premium gold mirror-work borders, micro-pearl hand embroidery, and floral resham work. Styled with a sweetheart-neck blouse and gold-fringe net dupatta.',
    price: 36500,
    discount: 10,
    rating: 4.8,
    reviewsCount: 2,
    sizes: ['S', 'M', 'L'],
    colors: ['Ivory Gold', 'Soft Champagne'],
    images: ['https://images.unsplash.com/photo-1605721911519-3dfeb3be25e7?auto=format&fit=crop&q=80&w=800'],
    category: 'Bridal Wear',
    stock: 4,
    isTrending: true,
    reviews: []
  },
  {
    id: 'prod_6',
    name: 'Rajkumari Zari Velvet Anarkali',
    description: 'Designed for luxury evening party wear, this heavy premium velvet floor-length Anarkali suit features rich gold thread-work on the neckline and hem. It comes with high-quality silk pants and an authentic woven organza dupatta.',
    price: 15400,
    discount: 15,
    rating: 4.6,
    reviewsCount: 4,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Deep Burgundy', 'Emerald Green', 'Royal Navy'],
    images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&q=80&w=800'],
    category: 'Party Wear',
    stock: 15,
    isBestSeller: true,
    reviews: []
  },
  {
    id: 'prod_7',
    name: 'Sabyasachi Inspired Floral Lehenga',
    description: 'An outstanding boutique lehenga crafted from pure handprinted organza silk, with delicate floral patterns and micro-sequined borders. Perfectly lightweight yet highly elegant for bridesmaids and summer wedding festivals.',
    price: 32000,
    discount: 8,
    rating: 4.9,
    reviewsCount: 1,
    sizes: ['S', 'M', 'L'],
    colors: ['Blush Pink', 'Mint Green', 'Ivory Cream'],
    images: ['https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=800'],
    category: 'Lehengas',
    stock: 6,
    isNewArrival: true,
    reviews: []
  },
  {
    id: 'prod_8',
    name: 'Chanderi Gold Thread Designer Saree',
    description: 'Crafted by master weavers in Chanderi, this translucent cotton-silk saree features delicate gold buttis and a beautiful metallic borders. Suitable for formal events, daytime festivals, and classic elegance.',
    price: 11200,
    discount: 10,
    rating: 4.5,
    reviewsCount: 3,
    sizes: ['Free Size'],
    colors: ['Off-White Gold', 'Mustard Gold', 'Peach Gold'],
    images: ['https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&q=80&w=800'],
    category: 'Designer Sarees',
    stock: 18,
    reviews: []
  }
];

// In-Memory Database State Schema
interface DBState {
  users: (User & { passwordHash: string })[];
  products: Product[];
  orders: Order[];
  coupons: Coupon[];
  inquiries: Inquiry[];
  carts: { [userId: string]: { productId: string; quantity: number; selectedSize: string; selectedColor: string }[] };
  wishlists: { [userId: string]: string[] };
}

// Global variable to keep loaded DB in memory
let dbState: DBState | null = null;

// Helpers to Read and Write
function loadDB(): DBState {
  if (dbState) return dbState;

  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  if (fs.existsSync(DB_FILE)) {
    try {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      dbState = JSON.parse(data);
      return dbState!;
    } catch (e) {
      console.error('Failed to parse DB file, resetting', e);
    }
  }

  // Generate initial database
  dbState = {
    users: [
      {
        id: 'admin_1',
        name: 'Rithika (Admin)',
        email: 'rithika94881@gmail.com',
        role: UserRole.ADMIN,
        phone: '9488149176',
        address: '36/F, Thilagar 2nd Street, SN Palayam, Coimbatore - 641007, Tamil Nadu, India',
        createdAt: new Date('2026-05-01').toISOString(),
        passwordHash: 'admin123' // Simple hash for demo project
      },
      {
        id: 'staff_1',
        name: 'Priya Sharma (Staff)',
        email: 'staff@eleganza.com',
        role: UserRole.STAFF,
        phone: '9876543210',
        address: 'Avinashi Road, Coimbatore - 641004, Tamil Nadu, India',
        createdAt: new Date('2026-05-15').toISOString(),
        passwordHash: 'staff123'
      },
      {
        id: 'cust_1',
        name: 'Anjali Nair',
        email: 'customer@eleganza.com',
        role: UserRole.CUSTOMER,
        phone: '9444123456',
        address: '102, Lakshmi Apartments, Race Course, Coimbatore - 641018, Tamil Nadu, India',
        createdAt: new Date('2026-06-01').toISOString(),
        passwordHash: 'customer123'
      }
    ],
    products: DEFAULT_PRODUCTS,
    orders: [
      {
        id: 'ord_1001',
        userId: 'cust_1',
        customerName: 'Anjali Nair',
        customerEmail: 'customer@eleganza.com',
        customerPhone: '9444123456',
        shippingAddress: '102, Lakshmi Apartments, Race Course, Coimbatore - 641018, Tamil Nadu, India',
        items: [
          {
            productId: 'prod_2',
            name: 'Mayur Pallav Pure Banarasi Saree',
            price: 25075, // (29500 * 0.85)
            quantity: 1,
            size: 'Free Size',
            color: 'Wine Red',
            image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800'
          }
        ],
        subtotal: 25075,
        discountAmount: 2507.5, // 10% coupon ROYAL10 applied
        shippingFee: 150,
        total: 22717.5,
        paymentMethod: 'Online',
        paymentStatus: 'Paid',
        status: OrderStatus.DELIVERED,
        couponCode: 'ROYAL10',
        trackingNumber: 'ELG-TRK-7849102',
        createdAt: new Date('2026-06-15T12:00:00Z').toISOString(),
        updatedAt: new Date('2026-06-18T16:45:00Z').toISOString()
      },
      {
        id: 'ord_1002',
        userId: 'cust_1',
        customerName: 'Anjali Nair',
        customerEmail: 'customer@eleganza.com',
        customerPhone: '9444123456',
        shippingAddress: '102, Lakshmi Apartments, Race Course, Coimbatore - 641018, Tamil Nadu, India',
        items: [
          {
            productId: 'prod_6',
            name: 'Rajkumari Zari Velvet Anarkali',
            price: 13090, // (15400 * 0.85)
            quantity: 1,
            size: 'M',
            color: 'Deep Burgundy',
            image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&q=80&w=800'
          }
        ],
        subtotal: 13090,
        discountAmount: 0,
        shippingFee: 150,
        total: 13240,
        paymentMethod: 'COD',
        paymentStatus: 'Pending',
        status: OrderStatus.PROCESSING,
        trackingNumber: 'ELG-TRK-9051833',
        createdAt: new Date('2026-07-01T09:30:00Z').toISOString(),
        updatedAt: new Date('2026-07-01T14:20:00Z').toISOString()
      }
    ],
    coupons: DEFAULT_COUPONS,
    inquiries: [
      {
        id: 'inq_1',
        name: 'Sarah Joseph',
        email: 'sarah.j@example.com',
        phone: '9845123984',
        subject: 'Custom Saree Customization Inquiry',
        message: 'Hello, do you offer customized embroidery for Kanchipuram sarees? I want a specific floral design on the sleeve for a bridal order.',
        status: 'Open',
        createdAt: new Date('2026-06-28T08:15:00Z').toISOString()
      }
    ],
    carts: {
      'cust_1': [
        { productId: 'prod_4', quantity: 1, selectedSize: 'Free Size', selectedColor: 'Magenta & Gold' }
      ]
    },
    wishlists: {
      'cust_1': ['prod_1', 'prod_3']
    }
  };

  saveDB();
  return dbState!;
}

function saveDB() {
  if (!dbState) return;
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(dbState, null, 2), 'utf-8');
  } catch (e) {
    console.error('Failed to write DB file', e);
  }
}

// Data Manager Operations
export const dbManager = {
  // Users Operations
  getUsers: () => {
    const db = loadDB();
    return db.users.map(({ passwordHash, ...user }) => user);
  },

  findUserByEmail: (email: string) => {
    const db = loadDB();
    return db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  },

  registerUser: (name: string, email: string, passwordHash: string, role: UserRole = UserRole.CUSTOMER, phone?: string, address?: string) => {
    const db = loadDB();
    if (dbManager.findUserByEmail(email)) {
      throw new Error('User with this email already exists');
    }
    const newUser = {
      id: 'usr_' + Math.random().toString(36).substring(2, 9),
      name,
      email: email.toLowerCase(),
      role,
      phone,
      address,
      createdAt: new Date().toISOString(),
      passwordHash
    };
    db.users.push(newUser);
    saveDB();
    const { passwordHash: _, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  },

  verifyUser: (email: string, passwordPlain: string) => {
    const db = loadDB();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (user && user.passwordHash === passwordPlain) { // Simple string check for academic demo
      const { passwordHash: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }
    return null;
  },

  updateUserProfile: (userId: string, updates: { name?: string; phone?: string; address?: string }) => {
    const db = loadDB();
    const index = db.users.findIndex(u => u.id === userId);
    if (index === -1) throw new Error('User not found');
    db.users[index] = { ...db.users[index], ...updates };
    saveDB();
    const { passwordHash, ...userWithoutPassword } = db.users[index];
    return userWithoutPassword;
  },

  // Products Operations
  getProducts: () => {
    return loadDB().products;
  },

  getProductById: (id: string) => {
    return loadDB().products.find(p => p.id === id) || null;
  },

  addProduct: (productData: Omit<Product, 'id' | 'rating' | 'reviewsCount' | 'reviews'>) => {
    const db = loadDB();
    const newProduct: Product = {
      ...productData,
      id: 'prod_' + Math.random().toString(36).substring(2, 9),
      rating: 5.0,
      reviewsCount: 0,
      reviews: []
    };
    db.products.push(newProduct);
    saveDB();
    return newProduct;
  },

  editProduct: (id: string, updates: Partial<Product>) => {
    const db = loadDB();
    const index = db.products.findIndex(p => p.id === id);
    if (index === -1) throw new Error('Product not found');
    db.products[index] = { ...db.products[index], ...updates };
    saveDB();
    return db.products[index];
  },

  deleteProduct: (id: string) => {
    const db = loadDB();
    const index = db.products.findIndex(p => p.id === id);
    if (index === -1) throw new Error('Product not found');
    db.products.splice(index, 1);
    saveDB();
    return true;
  },

  addProductReview: (productId: string, userId: string, userName: string, rating: number, comment: string) => {
    const db = loadDB();
    const product = db.products.find(p => p.id === productId);
    if (!product) throw new Error('Product not found');
    
    const newReview = {
      id: 'rev_' + Math.random().toString(36).substring(2, 9),
      userId,
      userName,
      rating,
      comment,
      createdAt: new Date().toISOString()
    };
    product.reviews = product.reviews || [];
    product.reviews.push(newReview);
    product.reviewsCount = product.reviews.length;
    // Recalculate average rating
    const totalRating = product.reviews.reduce((sum, r) => sum + r.rating, 0);
    product.rating = parseFloat((totalRating / product.reviewsCount).toFixed(1));
    saveDB();
    return product;
  },

  // Cart Operations
  getCart: (userId: string) => {
    const db = loadDB();
    return db.carts[userId] || [];
  },

  addToCart: (userId: string, productId: string, quantity: number, selectedSize: string, selectedColor: string) => {
    const db = loadDB();
    if (!db.carts[userId]) db.carts[userId] = [];
    const cart = db.carts[userId];
    
    // Check if item already exists
    const existingIndex = cart.findIndex(item => 
      item.productId === productId && 
      item.selectedSize === selectedSize && 
      item.selectedColor === selectedColor
    );

    if (existingIndex > -1) {
      cart[existingIndex].quantity += quantity;
    } else {
      cart.push({ productId, quantity, selectedSize, selectedColor });
    }
    saveDB();
    return cart;
  },

  updateCartItem: (userId: string, productId: string, quantity: number, selectedSize: string, selectedColor: string) => {
    const db = loadDB();
    const cart = db.carts[userId] || [];
    const index = cart.findIndex(item => 
      item.productId === productId && 
      item.selectedSize === selectedSize && 
      item.selectedColor === selectedColor
    );
    if (index > -1) {
      if (quantity <= 0) {
        cart.splice(index, 1);
      } else {
        cart[index].quantity = quantity;
      }
    }
    db.carts[userId] = cart;
    saveDB();
    return cart;
  },

  removeFromCart: (userId: string, productId: string, selectedSize: string, selectedColor: string) => {
    const db = loadDB();
    const cart = db.carts[userId] || [];
    const index = cart.findIndex(item => 
      item.productId === productId && 
      item.selectedSize === selectedSize && 
      item.selectedColor === selectedColor
    );
    if (index > -1) {
      cart.splice(index, 1);
    }
    db.carts[userId] = cart;
    saveDB();
    return cart;
  },

  clearCart: (userId: string) => {
    const db = loadDB();
    db.carts[userId] = [];
    saveDB();
    return [];
  },

  // Wishlist Operations
  getWishlist: (userId: string) => {
    const db = loadDB();
    return db.wishlists[userId] || [];
  },

  toggleWishlist: (userId: string, productId: string) => {
    const db = loadDB();
    if (!db.wishlists[userId]) db.wishlists[userId] = [];
    const list = db.wishlists[userId];
    const index = list.indexOf(productId);
    if (index > -1) {
      list.splice(index, 1);
    } else {
      list.push(productId);
    }
    saveDB();
    return list;
  },

  // Order Operations
  getOrders: () => {
    return loadDB().orders;
  },

  getUserOrders: (userId: string) => {
    return loadDB().orders.filter(o => o.userId === userId);
  },

  getOrderById: (id: string) => {
    return loadDB().orders.find(o => o.id === id) || null;
  },

  createOrder: (orderData: Omit<Order, 'id' | 'status' | 'trackingNumber' | 'createdAt' | 'updatedAt'>) => {
    const db = loadDB();
    
    // Validate and update stock counts
    for (const item of orderData.items) {
      const product = db.products.find(p => p.id === item.productId);
      if (product) {
        if (product.stock < item.quantity) {
          throw new Error(`Insufficient stock for ${product.name}. Remaining: ${product.stock}`);
        }
        product.stock -= item.quantity;
      }
    }

    const newOrder: Order = {
      ...orderData,
      id: 'ord_' + Math.floor(1000 + Math.random() * 9000), // Nice 4-digit ID
      status: OrderStatus.PENDING,
      trackingNumber: 'ELG-TRK-' + Math.floor(1000000 + Math.random() * 9000000),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.orders.unshift(newOrder); // Add to beginning of array
    saveDB();
    return newOrder;
  },

  updateOrderStatus: (id: string, status: OrderStatus, trackingNumber?: string) => {
    const db = loadDB();
    const index = db.orders.findIndex(o => o.id === id);
    if (index === -1) throw new Error('Order not found');
    
    db.orders[index].status = status;
    db.orders[index].updatedAt = new Date().toISOString();
    if (trackingNumber) {
      db.orders[index].trackingNumber = trackingNumber;
    }
    
    if (status === OrderStatus.DELIVERED) {
      db.orders[index].paymentStatus = 'Paid';
    }
    
    saveDB();
    return db.orders[index];
  },

  // Coupons
  getCoupons: () => {
    return loadDB().coupons;
  },

  validateCoupon: (code: string, cartTotal: number) => {
    const db = loadDB();
    const coupon = db.coupons.find(c => c.code.toUpperCase() === code.toUpperCase() && c.isActive);
    if (!coupon) return { valid: false, message: 'Invalid or expired coupon code' };
    if (cartTotal < coupon.minOrderValue) {
      return { 
        valid: false, 
        message: `Minimum order value for ${coupon.code} is ₹${coupon.minOrderValue}. Your cart total is ₹${cartTotal}` 
      };
    }
    return { valid: true, coupon };
  },

  // Inquiries
  submitInquiry: (inquiryData: Omit<Inquiry, 'id' | 'status' | 'createdAt'>) => {
    const db = loadDB();
    const newInquiry: Inquiry = {
      ...inquiryData,
      id: 'inq_' + Math.random().toString(36).substring(2, 9),
      status: 'Open',
      createdAt: new Date().toISOString()
    };
    db.inquiries.push(newInquiry);
    saveDB();
    return newInquiry;
  },

  getInquiries: () => {
    return loadDB().inquiries;
  },

  resolveInquiry: (id: string) => {
    const db = loadDB();
    const inquiry = db.inquiries.find(i => i.id === id);
    if (inquiry) {
      inquiry.status = 'Resolved';
      saveDB();
    }
    return inquiry;
  },

  // Dashboard Stats & Charts Generator
  getDashboardStats: (): DashboardStats => {
    const db = loadDB();
    
    // Count active categories
    const categoryCountMap: { [key: string]: number } = {};
    db.products.forEach(p => {
      categoryCountMap[p.category] = (categoryCountMap[p.category] || 0) + 1;
    });
    
    const categoryDistribution = Object.keys(categoryCountMap).map(name => ({
      name,
      value: categoryCountMap[name]
    }));

    // Revenue calculations
    const paidOrders = db.orders.filter(o => o.status !== OrderStatus.CANCELLED);
    const totalRevenue = paidOrders.reduce((sum, o) => sum + o.total, 0);

    // Dynamic Monthly Reports
    // Let's create a solid month breakdown ending in current month
    const monthlyRevenue = [
      { month: 'Jan', sales: 120000, orders: 8 },
      { month: 'Feb', sales: 145000, orders: 11 },
      { month: 'Mar', sales: 190000, orders: 14 },
      { month: 'Apr', sales: 240000, orders: 19 },
      { month: 'May', sales: 310000, orders: 23 },
      { month: 'Jun', sales: 380000, orders: 29 },
    ];
    
    // Add current month orders
    const currentMonthLabel = 'Jul';
    const julSales = paidOrders.reduce((sum, o) => sum + o.total, 0);
    const julOrders = paidOrders.length;
    monthlyRevenue.push({ month: currentMonthLabel, sales: julSales, orders: julOrders });

    // Top Selling Products
    const productSalesMap: { [prodId: string]: { name: string; count: number; revenue: number } } = {};
    paidOrders.forEach(order => {
      order.items.forEach(item => {
        if (!productSalesMap[item.productId]) {
          productSalesMap[item.productId] = { name: item.name, count: 0, revenue: 0 };
        }
        productSalesMap[item.productId].count += item.quantity;
        productSalesMap[item.productId].revenue += item.price * item.quantity;
      });
    });

    const topSellingProducts = Object.keys(productSalesMap).map(id => ({
      name: productSalesMap[id].name,
      salesCount: productSalesMap[id].count,
      revenue: productSalesMap[id].revenue
    })).sort((a, b) => b.salesCount - a.salesCount).slice(0, 5);

    // Fallback if no sales yet
    if (topSellingProducts.length === 0) {
      db.products.slice(0, 3).forEach((p, idx) => {
        topSellingProducts.push({
          name: p.name,
          salesCount: 15 - idx * 4,
          revenue: p.price * (15 - idx * 4) * (1 - p.discount / 100)
        });
      });
    }

    return {
      totalUsers: db.users.filter(u => u.role === UserRole.CUSTOMER).length,
      totalProducts: db.products.length,
      totalOrders: db.orders.length,
      totalRevenue,
      monthlyRevenue,
      categoryDistribution,
      topSellingProducts,
      recentOrders: db.orders.slice(0, 5)
    };
  }
};
