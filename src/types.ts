/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  ADMIN = 'Admin',
  STAFF = 'Staff',
  CUSTOMER = 'Customer',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  address?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  discount: number; // percentage
  rating: number;
  reviewsCount: number;
  sizes: string[];
  colors: string[];
  images: string[];
  category: string;
  stock: number;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isTrending?: boolean;
  reviews: Review[];
}

export interface CartItem {
  productId: string;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}

export interface WishlistItem {
  productId: string;
}

export enum OrderStatus {
  PENDING = 'Pending',
  PROCESSING = 'Processing',
  SHIPPED = 'Shipped',
  DELIVERED = 'Delivered',
  CANCELLED = 'Cancelled',
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number; // final price after discount when ordered
  quantity: number;
  size: string;
  color: string;
  image: string;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  total: number;
  paymentMethod: 'COD' | 'Online';
  paymentStatus: 'Pending' | 'Paid' | 'Failed';
  status: OrderStatus;
  couponCode?: string;
  trackingNumber?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  minOrderValue: number;
  isActive: boolean;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'Open' | 'Resolved';
  createdAt: string;
}

// Analytics interfaces for Dashboards
export interface DashboardStats {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  monthlyRevenue: { month: string; sales: number; orders: number }[];
  categoryDistribution: { name: string; value: number }[];
  topSellingProducts: { name: string; salesCount: number; revenue: number }[];
  recentOrders: Order[];
}

export interface CartItemDetailed {
  productId: string;
  name: string;
  price: number;
  discount: number;
  quantity: number;
  image: string;
  size: string;
  color: string;
}

export interface Cart {
  items: CartItemDetailed[];
}

export interface Wishlist {
  userId: string;
  productIds: string[];
}
