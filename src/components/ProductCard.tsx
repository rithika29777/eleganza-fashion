/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Heart, Star, ShoppingCart } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onAddToCart: (productId: string, quantity: number, size: string, color: string) => void;
  onToggleWishlist: (productId: string) => void;
  isWishlisted: boolean;
  onSelectProduct: (productId: string) => void;
  key?: string;
}

export default function ProductCard({
  product,
  onAddToCart,
  onToggleWishlist,
  isWishlisted,
  onSelectProduct,
}: ProductCardProps) {
  
  // Calculate final discounted price
  const discountedPrice = Math.round(product.price * (1 - product.discount / 100));

  // Default selection defaults for quick add
  const defaultSize = product.sizes[0] || 'Free Size';
  const defaultColor = product.colors[0] || 'Default';

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent opening details
    onAddToCart(product.id, 1, defaultSize, defaultColor);
  };

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleWishlist(product.id);
  };

  return (
    <div
      id={`product-card-${product.id}`}
      onClick={() => onSelectProduct(product.id)}
      className="group cursor-pointer bg-white border border-[#EAD0A1]/60 hover:border-[#4A0E1C] rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col relative"
    >
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 font-sans text-[9px] font-bold tracking-wider uppercase">
        {product.discount > 0 && (
          <span className="bg-[#4A0E1C] text-[#EAD0A1] px-2 py-1 rounded">
            {product.discount}% OFF
          </span>
        )}
        {product.isNewArrival && (
          <span className="bg-[#C5A059] text-white px-2 py-1 rounded">
            New Arrival
          </span>
        )}
        {product.isBestSeller && (
          <span className="bg-neutral-900 text-white px-2 py-1 rounded">
            Best Seller
          </span>
        )}
      </div>

      {/* Wishlist Button */}
      <button
        onClick={handleWishlistClick}
        className="absolute top-3 right-3 z-10 bg-white/80 hover:bg-white p-2 rounded-full border border-[#EAD0A1] hover:border-[#4A0E1C] text-[#4A0E1C] transition-colors"
        title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
      >
        <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-[#4A0E1C]' : ''}`} />
      </button>

      {/* Product Image Frame */}
      <div className="relative aspect-3/4 overflow-hidden bg-neutral-50 shrink-0">
        <img
          src={product.images[0]}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {/* Quick add panel on hover */}
        <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4">
          <button
            onClick={handleQuickAdd}
            disabled={product.stock <= 0}
            className="bg-[#4A0E1C] hover:bg-[#601224] text-[#EAD0A1] border border-[#EAD0A1] text-xs font-semibold py-2 px-5 rounded-full shadow-lg flex items-center gap-2 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            <span>{product.stock > 0 ? 'Quick Buy' : 'Sold Out'}</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Category */}
          <p className="text-[10px] tracking-widest text-[#C5A059] uppercase font-semibold font-sans mb-1">
            {product.category}
          </p>
          
          {/* Title */}
          <h3 className="font-serif text-sm text-[#4A0E1C] tracking-wide line-clamp-2 leading-snug group-hover:text-[#C5A059] transition-colors">
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1.5 mt-1.5">
            <div className="flex text-[#C5A059]">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  className={`h-3 w-3 ${
                    idx < Math.round(product.rating) ? 'fill-[#C5A059]' : 'text-neutral-200'
                  }`}
                />
              ))}
            </div>
            <span className="text-[10px] text-neutral-500 font-mono font-medium">
              ({product.rating})
            </span>
          </div>
        </div>

        {/* Pricing & Stock Details */}
        <div className="mt-3 flex items-baseline justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-bold font-mono text-[#4A0E1C]">
              ₹{discountedPrice.toLocaleString('en-IN')}
            </span>
            {product.discount > 0 && (
              <span className="text-[11px] line-through font-mono text-neutral-400">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
            )}
          </div>
          <span className={`text-[9px] font-sans font-bold uppercase ${product.stock > 0 ? (product.stock <= 3 ? 'text-amber-600' : 'text-emerald-700') : 'text-red-600'}`}>
            {product.stock > 0 ? (product.stock <= 3 ? `${product.stock} left` : 'In Stock') : 'Out of stock'}
          </span>
        </div>
      </div>
    </div>
  );
}
