var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path2 = __toESM(require("path"), 1);
var import_cors = __toESM(require("cors"), 1);
var import_vite = require("vite");

// server/db.ts
var import_fs = __toESM(require("fs"), 1);
var import_path = __toESM(require("path"), 1);
var DB_DIR = import_path.default.join(process.cwd(), "server", "data");
var DB_FILE = import_path.default.join(DB_DIR, "db.json");
var DEFAULT_COUPONS = [
  { code: "ROYAL10", discountType: "percentage", value: 10, minOrderValue: 5e3, isActive: true },
  { code: "GOLD20", discountType: "percentage", value: 20, minOrderValue: 15e3, isActive: true },
  { code: "ELEGANZA5000", discountType: "fixed", value: 5e3, minOrderValue: 3e4, isActive: true },
  { code: "FESTIVE15", discountType: "percentage", value: 15, minOrderValue: 1e4, isActive: true }
];
var DEFAULT_PRODUCTS = [
  {
    id: "prod_1",
    name: "Shahi Guldasta Kanchipuram Saree",
    description: "Exquisite hand-woven pure Kanchipuram silk saree featuring heavy gold zari borders and an elaborate maroon pallu depicting royal floral bouquets. Highly curated for the elite Indian bride. Set includes unstitched premium blouse fabric with matching hand-embroidered sleeve motifs.",
    price: 48e3,
    discount: 10,
    rating: 4.9,
    reviewsCount: 3,
    sizes: ["Free Size"],
    colors: ["Royal Maroon & Gold", "Crimson Red", "Antique Crimson"],
    images: ["/src/assets/images/eleganza_bridal_saree_showcase_1783065904243.jpg", "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800"],
    category: "Bridal Sarees",
    stock: 5,
    isNewArrival: true,
    isBestSeller: true,
    isTrending: true,
    reviews: [
      { id: "rev_1", userId: "cust_2", userName: "Aarti Krishnan", rating: 5, comment: "Absolutely stunning! The gold embroidery and silk texture are of incredibly high quality. Worth every rupee.", createdAt: "2026-06-15T10:30:00Z" },
      { id: "rev_2", userId: "cust_3", userName: "Meera Iyer", rating: 5, comment: "Draped this for my engagement, got endless compliments. Eleganza is indeed premium.", createdAt: "2026-06-20T14:15:00Z" }
    ]
  },
  {
    id: "prod_2",
    name: "Mayur Pallav Pure Banarasi Saree",
    description: "Luxurious pure Banarasi georgette silk saree in deep wine red, featuring authentic antique gold zari jaal work showcasing hand-woven peacock (Mayur) motifs across the fabric. A timeless masterpiece that blends heritage with modern luxury.",
    price: 29500,
    discount: 15,
    rating: 4.8,
    reviewsCount: 1,
    sizes: ["Free Size"],
    colors: ["Wine Red", "Emerald Green", "Royal Blue"],
    images: ["https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800"],
    category: "Silk Sarees",
    stock: 8,
    isBestSeller: true,
    reviews: [
      { id: "rev_3", userId: "cust_4", userName: "Divya Nair", rating: 4, comment: "Beautiful heavy saree. Perfect for close family weddings.", createdAt: "2026-06-10T09:45:00Z" }
    ]
  },
  {
    id: "prod_3",
    name: "Gulab Bari Royal Maroon Lehenga",
    description: "Breathtaking bridal lehenga in rich velvet and heavy raw silk. Handcrafted with gold dabka and zardozi embroidery forming beautiful floral fields (Gulab Bari). Designed with comfortable soft satin lining, double sheer organza dupattas, and detailed hand-sewn tassels.",
    price: 89e3,
    discount: 12,
    rating: 5,
    reviewsCount: 2,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Royal Maroon", "Deep Crimson"],
    images: ["https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=800", "https://images.unsplash.com/photo-1605721911519-3dfeb3be25e7?auto=format&fit=crop&q=80&w=800"],
    category: "Lehengas",
    stock: 3,
    isTrending: true,
    reviews: [
      { id: "rev_4", userId: "cust_5", userName: "Ritu Sen", rating: 5, comment: "The craftsmanship on this lehenga is otherworldly. Extremely heavy and royal looking.", createdAt: "2026-06-25T11:00:00Z" }
    ]
  },
  {
    id: "prod_4",
    name: "Devsena Temple Border Silk Saree",
    description: "Drape yourself in south Indian royalty. Made from pure Kanchipuram mulberry silk, this beautiful magenta saree features thick antique gold tissue temple borders, dynamic check motifs, and a gorgeous geometric zari pallu.",
    price: 19800,
    discount: 5,
    rating: 4.7,
    reviewsCount: 1,
    sizes: ["Free Size"],
    colors: ["Magenta & Gold", "Teal & Gold"],
    images: ["https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&q=80&w=800"],
    category: "Silk Sarees",
    stock: 12,
    isNewArrival: true,
    reviews: []
  },
  {
    id: "prod_5",
    name: "Noor Jahan Ivory Lehenga Set",
    description: "Exquisite ivory georgette bridal lehenga embellished with premium gold mirror-work borders, micro-pearl hand embroidery, and floral resham work. Styled with a sweetheart-neck blouse and gold-fringe net dupatta.",
    price: 36500,
    discount: 10,
    rating: 4.8,
    reviewsCount: 2,
    sizes: ["S", "M", "L"],
    colors: ["Ivory Gold", "Soft Champagne"],
    images: ["https://images.unsplash.com/photo-1605721911519-3dfeb3be25e7?auto=format&fit=crop&q=80&w=800"],
    category: "Bridal Wear",
    stock: 4,
    isTrending: true,
    reviews: []
  },
  {
    id: "prod_6",
    name: "Rajkumari Zari Velvet Anarkali",
    description: "Designed for luxury evening party wear, this heavy premium velvet floor-length Anarkali suit features rich gold thread-work on the neckline and hem. It comes with high-quality silk pants and an authentic woven organza dupatta.",
    price: 15400,
    discount: 15,
    rating: 4.6,
    reviewsCount: 4,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Deep Burgundy", "Emerald Green", "Royal Navy"],
    images: ["https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&q=80&w=800"],
    category: "Party Wear",
    stock: 15,
    isBestSeller: true,
    reviews: []
  },
  {
    id: "prod_7",
    name: "Sabyasachi Inspired Floral Lehenga",
    description: "An outstanding boutique lehenga crafted from pure handprinted organza silk, with delicate floral patterns and micro-sequined borders. Perfectly lightweight yet highly elegant for bridesmaids and summer wedding festivals.",
    price: 32e3,
    discount: 8,
    rating: 4.9,
    reviewsCount: 1,
    sizes: ["S", "M", "L"],
    colors: ["Blush Pink", "Mint Green", "Ivory Cream"],
    images: ["https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=800"],
    category: "Lehengas",
    stock: 6,
    isNewArrival: true,
    reviews: []
  },
  {
    id: "prod_8",
    name: "Chanderi Gold Thread Designer Saree",
    description: "Crafted by master weavers in Chanderi, this translucent cotton-silk saree features delicate gold buttis and a beautiful metallic borders. Suitable for formal events, daytime festivals, and classic elegance.",
    price: 11200,
    discount: 10,
    rating: 4.5,
    reviewsCount: 3,
    sizes: ["Free Size"],
    colors: ["Off-White Gold", "Mustard Gold", "Peach Gold"],
    images: ["https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&q=80&w=800"],
    category: "Designer Sarees",
    stock: 18,
    reviews: []
  }
];
var dbState = null;
function loadDB() {
  if (dbState) return dbState;
  if (!import_fs.default.existsSync(DB_DIR)) {
    import_fs.default.mkdirSync(DB_DIR, { recursive: true });
  }
  if (import_fs.default.existsSync(DB_FILE)) {
    try {
      const data = import_fs.default.readFileSync(DB_FILE, "utf-8");
      dbState = JSON.parse(data);
      return dbState;
    } catch (e) {
      console.error("Failed to parse DB file, resetting", e);
    }
  }
  dbState = {
    users: [
      {
        id: "admin_1",
        name: "Rithika (Admin)",
        email: "rithika94881@gmail.com",
        role: "Admin" /* ADMIN */,
        phone: "9488149176",
        address: "36/F, Thilagar 2nd Street, SN Palayam, Coimbatore - 641007, Tamil Nadu, India",
        createdAt: (/* @__PURE__ */ new Date("2026-05-01")).toISOString(),
        passwordHash: "admin123"
        // Simple hash for demo project
      },
      {
        id: "staff_1",
        name: "Priya Sharma (Staff)",
        email: "staff@eleganza.com",
        role: "Staff" /* STAFF */,
        phone: "9876543210",
        address: "Avinashi Road, Coimbatore - 641004, Tamil Nadu, India",
        createdAt: (/* @__PURE__ */ new Date("2026-05-15")).toISOString(),
        passwordHash: "staff123"
      },
      {
        id: "cust_1",
        name: "Anjali Nair",
        email: "customer@eleganza.com",
        role: "Customer" /* CUSTOMER */,
        phone: "9444123456",
        address: "102, Lakshmi Apartments, Race Course, Coimbatore - 641018, Tamil Nadu, India",
        createdAt: (/* @__PURE__ */ new Date("2026-06-01")).toISOString(),
        passwordHash: "customer123"
      }
    ],
    products: DEFAULT_PRODUCTS,
    orders: [
      {
        id: "ord_1001",
        userId: "cust_1",
        customerName: "Anjali Nair",
        customerEmail: "customer@eleganza.com",
        customerPhone: "9444123456",
        shippingAddress: "102, Lakshmi Apartments, Race Course, Coimbatore - 641018, Tamil Nadu, India",
        items: [
          {
            productId: "prod_2",
            name: "Mayur Pallav Pure Banarasi Saree",
            price: 25075,
            // (29500 * 0.85)
            quantity: 1,
            size: "Free Size",
            color: "Wine Red",
            image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800"
          }
        ],
        subtotal: 25075,
        discountAmount: 2507.5,
        // 10% coupon ROYAL10 applied
        shippingFee: 150,
        total: 22717.5,
        paymentMethod: "Online",
        paymentStatus: "Paid",
        status: "Delivered" /* DELIVERED */,
        couponCode: "ROYAL10",
        trackingNumber: "ELG-TRK-7849102",
        createdAt: (/* @__PURE__ */ new Date("2026-06-15T12:00:00Z")).toISOString(),
        updatedAt: (/* @__PURE__ */ new Date("2026-06-18T16:45:00Z")).toISOString()
      },
      {
        id: "ord_1002",
        userId: "cust_1",
        customerName: "Anjali Nair",
        customerEmail: "customer@eleganza.com",
        customerPhone: "9444123456",
        shippingAddress: "102, Lakshmi Apartments, Race Course, Coimbatore - 641018, Tamil Nadu, India",
        items: [
          {
            productId: "prod_6",
            name: "Rajkumari Zari Velvet Anarkali",
            price: 13090,
            // (15400 * 0.85)
            quantity: 1,
            size: "M",
            color: "Deep Burgundy",
            image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&q=80&w=800"
          }
        ],
        subtotal: 13090,
        discountAmount: 0,
        shippingFee: 150,
        total: 13240,
        paymentMethod: "COD",
        paymentStatus: "Pending",
        status: "Processing" /* PROCESSING */,
        trackingNumber: "ELG-TRK-9051833",
        createdAt: (/* @__PURE__ */ new Date("2026-07-01T09:30:00Z")).toISOString(),
        updatedAt: (/* @__PURE__ */ new Date("2026-07-01T14:20:00Z")).toISOString()
      }
    ],
    coupons: DEFAULT_COUPONS,
    inquiries: [
      {
        id: "inq_1",
        name: "Sarah Joseph",
        email: "sarah.j@example.com",
        phone: "9845123984",
        subject: "Custom Saree Customization Inquiry",
        message: "Hello, do you offer customized embroidery for Kanchipuram sarees? I want a specific floral design on the sleeve for a bridal order.",
        status: "Open",
        createdAt: (/* @__PURE__ */ new Date("2026-06-28T08:15:00Z")).toISOString()
      }
    ],
    carts: {
      "cust_1": [
        { productId: "prod_4", quantity: 1, selectedSize: "Free Size", selectedColor: "Magenta & Gold" }
      ]
    },
    wishlists: {
      "cust_1": ["prod_1", "prod_3"]
    }
  };
  saveDB();
  return dbState;
}
function saveDB() {
  if (!dbState) return;
  try {
    import_fs.default.writeFileSync(DB_FILE, JSON.stringify(dbState, null, 2), "utf-8");
  } catch (e) {
    console.error("Failed to write DB file", e);
  }
}
var dbManager = {
  // Users Operations
  getUsers: () => {
    const db = loadDB();
    return db.users.map(({ passwordHash, ...user }) => user);
  },
  findUserByEmail: (email) => {
    const db = loadDB();
    return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  },
  registerUser: (name, email, passwordHash, role = "Customer" /* CUSTOMER */, phone, address) => {
    const db = loadDB();
    if (dbManager.findUserByEmail(email)) {
      throw new Error("User with this email already exists");
    }
    const newUser = {
      id: "usr_" + Math.random().toString(36).substring(2, 9),
      name,
      email: email.toLowerCase(),
      role,
      phone,
      address,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      passwordHash
    };
    db.users.push(newUser);
    saveDB();
    const { passwordHash: _, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  },
  verifyUser: (email, passwordPlain) => {
    const db = loadDB();
    const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (user && user.passwordHash === passwordPlain) {
      const { passwordHash: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }
    return null;
  },
  updateUserProfile: (userId, updates) => {
    const db = loadDB();
    const index = db.users.findIndex((u) => u.id === userId);
    if (index === -1) throw new Error("User not found");
    db.users[index] = { ...db.users[index], ...updates };
    saveDB();
    const { passwordHash, ...userWithoutPassword } = db.users[index];
    return userWithoutPassword;
  },
  // Products Operations
  getProducts: () => {
    return loadDB().products;
  },
  getProductById: (id) => {
    return loadDB().products.find((p) => p.id === id) || null;
  },
  addProduct: (productData) => {
    const db = loadDB();
    const newProduct = {
      ...productData,
      id: "prod_" + Math.random().toString(36).substring(2, 9),
      rating: 5,
      reviewsCount: 0,
      reviews: []
    };
    db.products.push(newProduct);
    saveDB();
    return newProduct;
  },
  editProduct: (id, updates) => {
    const db = loadDB();
    const index = db.products.findIndex((p) => p.id === id);
    if (index === -1) throw new Error("Product not found");
    db.products[index] = { ...db.products[index], ...updates };
    saveDB();
    return db.products[index];
  },
  deleteProduct: (id) => {
    const db = loadDB();
    const index = db.products.findIndex((p) => p.id === id);
    if (index === -1) throw new Error("Product not found");
    db.products.splice(index, 1);
    saveDB();
    return true;
  },
  addProductReview: (productId, userId, userName, rating, comment) => {
    const db = loadDB();
    const product = db.products.find((p) => p.id === productId);
    if (!product) throw new Error("Product not found");
    const newReview = {
      id: "rev_" + Math.random().toString(36).substring(2, 9),
      userId,
      userName,
      rating,
      comment,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    product.reviews = product.reviews || [];
    product.reviews.push(newReview);
    product.reviewsCount = product.reviews.length;
    const totalRating = product.reviews.reduce((sum, r) => sum + r.rating, 0);
    product.rating = parseFloat((totalRating / product.reviewsCount).toFixed(1));
    saveDB();
    return product;
  },
  // Cart Operations
  getCart: (userId) => {
    const db = loadDB();
    return db.carts[userId] || [];
  },
  addToCart: (userId, productId, quantity, selectedSize, selectedColor) => {
    const db = loadDB();
    if (!db.carts[userId]) db.carts[userId] = [];
    const cart = db.carts[userId];
    const existingIndex = cart.findIndex(
      (item) => item.productId === productId && item.selectedSize === selectedSize && item.selectedColor === selectedColor
    );
    if (existingIndex > -1) {
      cart[existingIndex].quantity += quantity;
    } else {
      cart.push({ productId, quantity, selectedSize, selectedColor });
    }
    saveDB();
    return cart;
  },
  updateCartItem: (userId, productId, quantity, selectedSize, selectedColor) => {
    const db = loadDB();
    const cart = db.carts[userId] || [];
    const index = cart.findIndex(
      (item) => item.productId === productId && item.selectedSize === selectedSize && item.selectedColor === selectedColor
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
  removeFromCart: (userId, productId, selectedSize, selectedColor) => {
    const db = loadDB();
    const cart = db.carts[userId] || [];
    const index = cart.findIndex(
      (item) => item.productId === productId && item.selectedSize === selectedSize && item.selectedColor === selectedColor
    );
    if (index > -1) {
      cart.splice(index, 1);
    }
    db.carts[userId] = cart;
    saveDB();
    return cart;
  },
  clearCart: (userId) => {
    const db = loadDB();
    db.carts[userId] = [];
    saveDB();
    return [];
  },
  // Wishlist Operations
  getWishlist: (userId) => {
    const db = loadDB();
    return db.wishlists[userId] || [];
  },
  toggleWishlist: (userId, productId) => {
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
  getUserOrders: (userId) => {
    return loadDB().orders.filter((o) => o.userId === userId);
  },
  getOrderById: (id) => {
    return loadDB().orders.find((o) => o.id === id) || null;
  },
  createOrder: (orderData) => {
    const db = loadDB();
    for (const item of orderData.items) {
      const product = db.products.find((p) => p.id === item.productId);
      if (product) {
        if (product.stock < item.quantity) {
          throw new Error(`Insufficient stock for ${product.name}. Remaining: ${product.stock}`);
        }
        product.stock -= item.quantity;
      }
    }
    const newOrder = {
      ...orderData,
      id: "ord_" + Math.floor(1e3 + Math.random() * 9e3),
      // Nice 4-digit ID
      status: "Pending" /* PENDING */,
      trackingNumber: "ELG-TRK-" + Math.floor(1e6 + Math.random() * 9e6),
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.orders.unshift(newOrder);
    saveDB();
    return newOrder;
  },
  updateOrderStatus: (id, status, trackingNumber) => {
    const db = loadDB();
    const index = db.orders.findIndex((o) => o.id === id);
    if (index === -1) throw new Error("Order not found");
    db.orders[index].status = status;
    db.orders[index].updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    if (trackingNumber) {
      db.orders[index].trackingNumber = trackingNumber;
    }
    if (status === "Delivered" /* DELIVERED */) {
      db.orders[index].paymentStatus = "Paid";
    }
    saveDB();
    return db.orders[index];
  },
  // Coupons
  getCoupons: () => {
    return loadDB().coupons;
  },
  validateCoupon: (code, cartTotal) => {
    const db = loadDB();
    const coupon = db.coupons.find((c) => c.code.toUpperCase() === code.toUpperCase() && c.isActive);
    if (!coupon) return { valid: false, message: "Invalid or expired coupon code" };
    if (cartTotal < coupon.minOrderValue) {
      return {
        valid: false,
        message: `Minimum order value for ${coupon.code} is \u20B9${coupon.minOrderValue}. Your cart total is \u20B9${cartTotal}`
      };
    }
    return { valid: true, coupon };
  },
  // Inquiries
  submitInquiry: (inquiryData) => {
    const db = loadDB();
    const newInquiry = {
      ...inquiryData,
      id: "inq_" + Math.random().toString(36).substring(2, 9),
      status: "Open",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.inquiries.push(newInquiry);
    saveDB();
    return newInquiry;
  },
  getInquiries: () => {
    return loadDB().inquiries;
  },
  resolveInquiry: (id) => {
    const db = loadDB();
    const inquiry = db.inquiries.find((i) => i.id === id);
    if (inquiry) {
      inquiry.status = "Resolved";
      saveDB();
    }
    return inquiry;
  },
  // Dashboard Stats & Charts Generator
  getDashboardStats: () => {
    const db = loadDB();
    const categoryCountMap = {};
    db.products.forEach((p) => {
      categoryCountMap[p.category] = (categoryCountMap[p.category] || 0) + 1;
    });
    const categoryDistribution = Object.keys(categoryCountMap).map((name) => ({
      name,
      value: categoryCountMap[name]
    }));
    const paidOrders = db.orders.filter((o) => o.status !== "Cancelled" /* CANCELLED */);
    const totalRevenue = paidOrders.reduce((sum, o) => sum + o.total, 0);
    const monthlyRevenue = [
      { month: "Jan", sales: 12e4, orders: 8 },
      { month: "Feb", sales: 145e3, orders: 11 },
      { month: "Mar", sales: 19e4, orders: 14 },
      { month: "Apr", sales: 24e4, orders: 19 },
      { month: "May", sales: 31e4, orders: 23 },
      { month: "Jun", sales: 38e4, orders: 29 }
    ];
    const currentMonthLabel = "Jul";
    const julSales = paidOrders.reduce((sum, o) => sum + o.total, 0);
    const julOrders = paidOrders.length;
    monthlyRevenue.push({ month: currentMonthLabel, sales: julSales, orders: julOrders });
    const productSalesMap = {};
    paidOrders.forEach((order) => {
      order.items.forEach((item) => {
        if (!productSalesMap[item.productId]) {
          productSalesMap[item.productId] = { name: item.name, count: 0, revenue: 0 };
        }
        productSalesMap[item.productId].count += item.quantity;
        productSalesMap[item.productId].revenue += item.price * item.quantity;
      });
    });
    const topSellingProducts = Object.keys(productSalesMap).map((id) => ({
      name: productSalesMap[id].name,
      salesCount: productSalesMap[id].count,
      revenue: productSalesMap[id].revenue
    })).sort((a, b) => b.salesCount - a.salesCount).slice(0, 5);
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
      totalUsers: db.users.filter((u) => u.role === "Customer" /* CUSTOMER */).length,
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

// server.ts
var import_genai = require("@google/genai");
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config();
var app = (0, import_express.default)();
var PORT = 3e3;
app.use((0, import_cors.default)());
app.use(import_express.default.json());
var getAuthUser = (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const userId = authHeader.split(" ")[1];
  const users = dbManager.getUsers();
  const db = dbManager;
  const found = users.find((u) => u.id === userId);
  return found || null;
};
app.post("/api/auth/register", (req, res) => {
  const { name, email, password, role, phone, address } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email and password are required" });
  }
  try {
    const user = dbManager.registerUser(name, email, password, role || "Customer" /* CUSTOMER */, phone, address);
    res.status(201).json({ message: "User registered successfully", user });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }
  const user = dbManager.verifyUser(email, password);
  if (!user) {
    return res.status(401).json({ error: "Invalid email or password" });
  }
  res.json({ message: "Login successful", user, token: user.id });
});
app.get("/api/auth/me", (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  res.json({ user });
});
app.put("/api/auth/profile", (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const { name, phone, address } = req.body;
  try {
    const updatedUser = dbManager.updateUserProfile(user.id, { name, phone, address });
    res.json({ message: "Profile updated successfully", user: updatedUser });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});
app.get("/api/products", (req, res) => {
  let products = dbManager.getProducts();
  const { category, search, sort } = req.query;
  if (category && category !== "All") {
    products = products.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  }
  if (search) {
    const q = search.toLowerCase();
    products = products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    );
  }
  if (sort) {
    if (sort === "price-low") {
      products = [...products].sort((a, b) => {
        const pA = a.price * (1 - a.discount / 100);
        const pB = b.price * (1 - b.discount / 100);
        return pA - pB;
      });
    } else if (sort === "price-high") {
      products = [...products].sort((a, b) => {
        const pA = a.price * (1 - a.discount / 100);
        const pB = b.price * (1 - b.discount / 100);
        return pB - pA;
      });
    } else if (sort === "rating") {
      products = [...products].sort((a, b) => b.rating - a.rating);
    }
  }
  res.json({ products });
});
app.get("/api/products/:id", (req, res) => {
  const product = dbManager.getProductById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }
  res.json({ product });
});
app.post("/api/products/:id/review", (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    return res.status(401).json({ error: "Unauthorized. Please login to review products" });
  }
  const { rating, comment } = req.body;
  if (!rating || !comment) {
    return res.status(400).json({ error: "Rating and comment are required" });
  }
  try {
    const updatedProduct = dbManager.addProductReview(req.params.id, user.id, user.name, Number(rating), comment);
    res.json({ message: "Review added successfully", product: updatedProduct });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});
app.get("/api/cart", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  const cart = dbManager.getCart(user.id);
  res.json({ cart });
});
app.post("/api/cart/add", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  const { productId, quantity, selectedSize, selectedColor } = req.body;
  if (!productId || !quantity || !selectedSize || !selectedColor) {
    return res.status(400).json({ error: "All fields are required" });
  }
  const cart = dbManager.addToCart(user.id, productId, Number(quantity), selectedSize, selectedColor);
  res.json({ message: "Item added to cart", cart });
});
app.post("/api/cart/update", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  const { productId, quantity, selectedSize, selectedColor } = req.body;
  const cart = dbManager.updateCartItem(user.id, productId, Number(quantity), selectedSize, selectedColor);
  res.json({ message: "Cart item updated", cart });
});
app.post("/api/cart/remove", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  const { productId, selectedSize, selectedColor } = req.body;
  const cart = dbManager.removeFromCart(user.id, productId, selectedSize, selectedColor);
  res.json({ message: "Item removed from cart", cart });
});
app.post("/api/cart/clear", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  const cart = dbManager.clearCart(user.id);
  res.json({ message: "Cart cleared", cart });
});
app.get("/api/wishlist", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  const wishlist = dbManager.getWishlist(user.id);
  res.json({ wishlist });
});
app.post("/api/wishlist/toggle", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  const { productId } = req.body;
  if (!productId) return res.status(400).json({ error: "Product ID is required" });
  const wishlist = dbManager.toggleWishlist(user.id, productId);
  res.json({ message: "Wishlist toggled", wishlist });
});
app.post("/api/coupons/validate", (req, res) => {
  const { code, cartTotal } = req.body;
  if (!code || cartTotal === void 0) {
    return res.status(400).json({ error: "Coupon code and cart total are required" });
  }
  const result = dbManager.validateCoupon(code, Number(cartTotal));
  res.json(result);
});
app.post("/api/orders", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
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
    return res.status(400).json({ error: "Missing shipping details or order items" });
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
      paymentStatus: paymentMethod === "Online" ? "Paid" : "Pending",
      couponCode
    });
    dbManager.clearCart(user.id);
    res.status(201).json({ message: "Order placed successfully", order });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});
app.get("/api/orders", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  if (user.role === "Admin" /* ADMIN */ || user.role === "Staff" /* STAFF */) {
    return res.json({ orders: dbManager.getOrders() });
  } else {
    return res.json({ orders: dbManager.getUserOrders(user.id) });
  }
});
app.post("/api/orders/:id/status", (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== "Admin" /* ADMIN */ && user.role !== "Staff" /* STAFF */) {
    return res.status(403).json({ error: "Forbidden. Admin or Staff privileges required" });
  }
  const { status, trackingNumber } = req.body;
  if (!status) return res.status(400).json({ error: "Status is required" });
  try {
    const updatedOrder = dbManager.updateOrderStatus(req.params.id, status, trackingNumber);
    res.json({ message: "Order status updated successfully", order: updatedOrder });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});
app.post("/api/contact", (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  if (!name || !email || !phone || !subject || !message) {
    return res.status(400).json({ error: "All fields are required" });
  }
  const inquiry = dbManager.submitInquiry({ name, email, phone, subject, message });
  res.status(201).json({ message: "Inquiry submitted successfully! Our fashion consultants will contact you shortly.", inquiry });
});
app.get("/api/inquiries", (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== "Admin" /* ADMIN */) {
    return res.status(403).json({ error: "Forbidden. Admin access required." });
  }
  res.json({ inquiries: dbManager.getInquiries() });
});
app.post("/api/inquiries/:id/resolve", (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== "Admin" /* ADMIN */) {
    return res.status(403).json({ error: "Forbidden. Admin access required." });
  }
  const inquiry = dbManager.resolveInquiry(req.params.id);
  if (!inquiry) return res.status(404).json({ error: "Inquiry not found" });
  res.json({ message: "Inquiry marked as resolved", inquiry });
});
app.post("/api/admin/products", (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== "Admin" /* ADMIN */) {
    return res.status(403).json({ error: "Forbidden. Admin privileges required" });
  }
  const { name, description, price, discount, sizes, colors, images, category, stock, isNewArrival, isBestSeller, isTrending } = req.body;
  if (!name || !description || price === void 0 || !category || stock === void 0) {
    return res.status(400).json({ error: "Name, description, price, category, and stock are required" });
  }
  try {
    const product = dbManager.addProduct({
      name,
      description,
      price: Number(price),
      discount: Number(discount || 0),
      sizes: sizes || ["Free Size"],
      colors: colors || ["Default"],
      images: images || ["https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800"],
      category,
      stock: Number(stock),
      isNewArrival: !!isNewArrival,
      isBestSeller: !!isBestSeller,
      isTrending: !!isTrending
    });
    res.status(201).json({ message: "Product added successfully", product });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});
app.put("/api/admin/products/:id", (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== "Admin" /* ADMIN */) {
    return res.status(403).json({ error: "Forbidden. Admin privileges required" });
  }
  try {
    const updated = dbManager.editProduct(req.params.id, req.body);
    res.json({ message: "Product updated successfully", product: updated });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});
app.delete("/api/admin/products/:id", (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== "Admin" /* ADMIN */) {
    return res.status(403).json({ error: "Forbidden. Admin privileges required" });
  }
  try {
    dbManager.deleteProduct(req.params.id);
    res.json({ message: "Product deleted successfully", id: req.params.id });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});
app.get("/api/analytics", (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== "Admin" /* ADMIN */ && user.role !== "Staff" /* STAFF */) {
    return res.status(403).json({ error: "Forbidden. Admin or Staff access required." });
  }
  const stats = dbManager.getDashboardStats();
  res.json({ stats });
});
app.get("/api/admin/customers", (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== "Admin" /* ADMIN */) {
    return res.status(403).json({ error: "Forbidden. Admin access required" });
  }
  const customers = dbManager.getUsers();
  res.json({ customers });
});
var aiClient = null;
var getAIClient = () => {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is missing.");
    }
    aiClient = new import_genai.GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return aiClient;
};
app.post("/api/recommendations", async (req, res) => {
  const { preferences, wishlistProductIds, budget } = req.body;
  const prefText = preferences || "elegant festival silk saree";
  const budgetText = budget ? `\u20B9${budget}` : "Any range";
  const products = dbManager.getProducts();
  const catalogContext = products.map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    price: p.price * (1 - p.discount / 100),
    description: p.description.substring(0, 150) + "..."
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
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: import_genai.Type.OBJECT,
          properties: {
            stylingAdvice: { type: import_genai.Type.STRING },
            recommendedProductIds: {
              type: import_genai.Type.ARRAY,
              items: { type: import_genai.Type.STRING }
            },
            colorPaletteSuggestion: {
              type: import_genai.Type.ARRAY,
              items: { type: import_genai.Type.STRING }
            }
          },
          required: ["stylingAdvice", "recommendedProductIds", "colorPaletteSuggestion"]
        }
      }
    });
    const parsedResponse = JSON.parse(response.text || "{}");
    res.json(parsedResponse);
  } catch (error) {
    console.error("Gemini AI recommendation failed:", error.message);
    const matchingProducts = products.filter(
      (p) => p.category.toLowerCase().includes("saree") || p.name.toLowerCase().includes("saree")
    ).slice(0, 2).map((p) => p.id);
    const fallbackResponse = {
      stylingAdvice: `[PRE-CURATED REPRIEVE] For a regal and elegant appearance, we recommend draping heavy pure silk sarees in rich hues such as deep royal maroon or Kanchipuram crimson gold. Pair this draping with traditional heavy temple jewelry or Kundan accessories. A high-collar designer neck blouse with gold zari embroidery on sleeves will elevate this look for a premium heritage feel.`,
      recommendedProductIds: matchingProducts.length > 0 ? matchingProducts : ["prod_1", "prod_2"],
      colorPaletteSuggestion: ["Royal Gold", "Deep Maroon", "Antique Zari", "Champagne Ivory"],
      isDemoFallback: !process.env.GEMINI_API_KEY
    };
    res.json(fallbackResponse);
  }
});
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path2.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path2.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Eleganza Fashion Server running at http://localhost:${PORT}`);
  });
}
startServer();
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
//# sourceMappingURL=server.cjs.map
