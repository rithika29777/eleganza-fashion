/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Tag, Loader2, ArrowLeft, ShieldCheck, Ticket } from 'lucide-react';
import { Cart, User } from '../types';

interface CheckoutFormProps {
  cart: Cart | null;
  currentUser: User | null;
  onOrderPlaced: (order: any) => void;
  onBackToCart: () => void;
  token: string;
}

export default function CheckoutForm({
  cart,
  currentUser,
  onOrderPlaced,
  onBackToCart,
  token,
}: CheckoutFormProps) {
  // Shipping details
  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '9488149176');
  const [address, setAddress] = useState(currentUser?.address || '36/F, Thilagar 2nd Street, SN Palayam, Coimbatore');

  // Coupon promo state
  const [couponCode, setCouponCode] = useState('');
  const [activeCoupon, setActiveCoupon] = useState<any | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  // Payment states
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'Online'>('COD');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!cart || cart.items.length === 0) {
    return (
      <div className="text-center py-16 font-sans text-neutral-500">
        Your shopping bag is empty. Please add items to begin checkout.
      </div>
    );
  }

  const subtotal = cart.items.reduce((sum, item) => sum + (item.price * (1 - item.discount / 100)) * item.quantity, 0);
  const shippingFee = subtotal > 15000 ? 0 : 250; // Free delivery over ₹15,000

  // Calculate discount based on active coupon
  let discountAmount = 0;
  if (activeCoupon) {
    if (activeCoupon.type === 'Percent') {
      discountAmount = Math.round(subtotal * (activeCoupon.value / 100));
    } else {
      discountAmount = activeCoupon.value;
    }
  }

  const finalTotal = subtotal - discountAmount + shippingFee;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponError('');
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode, cartTotal: subtotal })
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        setActiveCoupon(data.coupon);
        setCouponCode('');
      } else {
        setCouponError(data.error || 'Invalid coupon code');
      }
    } catch (err) {
      setCouponError('Error validating coupon');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setActiveCoupon(null);
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim() || !phone.trim() || !address.trim()) {
      setErrorMsg('Please populate all shipping credentials.');
      return;
    }

    if (paymentMethod === 'Online') {
      if (!cardNumber || !cardExpiry || !cardCVV) {
        setErrorMsg('Please input your credit/debit card secure authorization details.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        customerName: name,
        customerPhone: phone,
        shippingAddress: address,
        items: cart.items.map(it => ({
          productId: it.productId,
          name: it.name,
          quantity: it.quantity,
          size: it.size,
          color: it.color,
          price: Math.round(it.price * (1 - it.discount / 100))
        })),
        subtotal,
        discountAmount,
        shippingFee,
        total: finalTotal,
        paymentMethod: paymentMethod === 'COD' ? 'Cash On Delivery' : 'Online',
        couponCode: activeCoupon ? activeCoupon.code : undefined
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok && data.order) {
        onOrderPlaced(data.order);
      } else {
        setErrorMsg(data.error || 'Transaction failed. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Network error. Failed to dispatch purchase receipt.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 font-sans text-xs text-neutral-600">
      
      {/* Left Column: Form (7 cols) */}
      <div className="lg:col-span-7 space-y-6">
        
        {/* Back navigation */}
        <button
          onClick={onBackToCart}
          className="inline-flex items-center gap-1 text-[#4A0E1C] hover:text-[#C5A059] font-semibold tracking-wide uppercase transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> <span>Back to shopping bag</span>
        </button>

        {/* Shipping Form */}
        <div className="bg-white border border-[#EAD0A1]/60 rounded-lg p-5 sm:p-6 space-y-5">
          <h3 className="font-serif text-sm font-semibold text-[#4A0E1C] border-b border-neutral-100 pb-2 flex items-center gap-1.5">
            1. Royal Delivery Location
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Recipient Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Priyadharshini Subramanian"
                className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800 focus:outline-none focus:border-[#4A0E1C]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Contact Phone Number</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit number"
                  className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Email Address</label>
                <input
                  type="email"
                  disabled
                  value={currentUser?.email || ''}
                  className="w-full bg-neutral-100 border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-400"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Detailed Shipping Address</label>
              <textarea
                required
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street address, apartment, locality, city, state, pin code"
                className="w-full bg-neutral-50 border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800 focus:outline-none focus:border-[#4A0E1C]"
              />
            </div>
          </div>
        </div>

        {/* Secure Payments Selection */}
        <div className="bg-white border border-[#EAD0A1]/60 rounded-lg p-5 sm:p-6 space-y-5">
          <h3 className="font-serif text-sm font-semibold text-[#4A0E1C] border-b border-neutral-100 pb-2">
            2. Secure Escrow Checkout Gateway
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Payment COD */}
            <div
              onClick={() => setPaymentMethod('COD')}
              className={`p-4 border rounded-md cursor-pointer flex flex-col justify-between transition-all ${
                paymentMethod === 'COD'
                  ? 'border-[#4A0E1C] bg-[#FCF9F2]/60'
                  : 'border-neutral-200 hover:border-[#EAD0A1]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-[#4A0E1C] uppercase tracking-wider">Cash On Delivery</span>
                <input
                  type="radio"
                  name="pmethod"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                  className="accent-[#4A0E1C]"
                />
              </div>
              <p className="text-[10px] text-neutral-400 leading-relaxed">
                Pay with Indian rupees (cash/UPI) upon receiving the parcels from Coimbatore courier stylist. No extra fees.
              </p>
            </div>

            {/* Payment Online */}
            <div
              onClick={() => setPaymentMethod('Online')}
              className={`p-4 border rounded-md cursor-pointer flex flex-col justify-between transition-all ${
                paymentMethod === 'Online'
                  ? 'border-[#4A0E1C] bg-[#FCF9F2]/60'
                  : 'border-neutral-200 hover:border-[#EAD0A1]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-[#4A0E1C] uppercase tracking-wider">Credit / Debit Card</span>
                <input
                  type="radio"
                  name="pmethod"
                  checked={paymentMethod === 'Online'}
                  onChange={() => setPaymentMethod('Online')}
                  className="accent-[#4A0E1C]"
                />
              </div>
              <p className="text-[10px] text-neutral-400 leading-relaxed">
                Unlock instant custom packaging and priority dispatch. Fully secured with end-to-end sandbox SSL.
              </p>
            </div>

          </div>

          {/* Online Credit card inputs */}
          {paymentMethod === 'Online' && (
            <div className="bg-[#FCF9F2]/30 border border-[#EAD0A1] p-4 rounded-md space-y-4 animate-fadeIn">
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Card Number</label>
                <input
                  type="text"
                  required
                  placeholder="4111 2222 3333 4444 (Visa sandbox)"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full bg-white border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800 text-xs font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Expiration Date</label>
                  <input
                    type="text"
                    required
                    placeholder="MM/YY"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full bg-white border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Security CVV Code</label>
                  <input
                    type="password"
                    required
                    placeholder="XXX"
                    maxLength={3}
                    value={cardCVV}
                    onChange={(e) => setCardCVV(e.target.value)}
                    className="w-full bg-white border border-[#EAD0A1]/60 rounded py-2 px-3 text-neutral-800 font-mono"
                  />
                </div>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Right Column: Order Summary & Coupons (5 cols) */}
      <div className="lg:col-span-5 space-y-6">
        
        {/* Shopping bag summary */}
        <div className="bg-[#FCF9F2] border border-[#EAD0A1] rounded-lg p-5 sm:p-6 space-y-4 shadow-sm">
          <h3 className="font-serif text-sm font-semibold text-[#4A0E1C] border-b border-[#EAD0A1] pb-2">
            Luxury Shopping Bag Summary
          </h3>

          {/* Items */}
          <div className="divide-y divide-neutral-100 max-h-60 overflow-y-auto pr-2 space-y-3">
            {cart.items.map((item, idx) => {
              const discountedPrice = Math.round(item.price * (1 - item.discount / 100));
              return (
                <div key={idx} className="flex gap-3 pt-3 first:pt-0">
                  <img
                    src={item.image}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-14 w-11 object-cover rounded border border-neutral-100"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif font-semibold text-[#4A0E1C] truncate">{item.name}</h4>
                    <p className="text-[10px] text-neutral-400 font-mono mt-0.5">
                      Size: {item.size} | Color: {item.color} | Qty: {item.quantity}
                    </p>
                    <p className="font-mono text-[#4A0E1C] font-semibold mt-1">
                      ₹{discountedPrice.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Coupon Input box */}
          <div className="border-t border-[#EAD0A1] pt-4">
            {activeCoupon ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded p-3 flex justify-between items-center text-emerald-800">
                <div className="flex items-center gap-2">
                  <Ticket className="h-4 w-4" />
                  <div>
                    <span className="font-bold">{activeCoupon.code}</span>
                    <span className="text-[10px] block font-medium">Applied {activeCoupon.type === 'Percent' ? `${activeCoupon.value}% OFF` : `₹${activeCoupon.value} discount`}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveCoupon}
                  className="text-[10px] text-neutral-400 hover:text-red-500 font-bold hover:underline"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="space-y-2">
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Tag className="h-3.5 w-3.5" /> Apply Boutique Promo Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="ELEGANZAGOLD, BRIDAL20"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    className="flex-1 bg-white border border-[#EAD0A1] rounded py-2 px-3 uppercase text-xs font-mono"
                  />
                  <button
                    type="submit"
                    disabled={couponLoading}
                    className="bg-[#4A0E1C] hover:bg-[#601224] text-[#EAD0A1] border border-[#EAD0A1] px-4 rounded text-[10px] font-bold uppercase cursor-pointer flex items-center"
                  >
                    {couponLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Apply'}
                  </button>
                </div>
                {couponError && (
                  <p className="text-red-500 text-[10px] font-semibold mt-1">{couponError}</p>
                )}
                <p className="text-[10px] text-neutral-400 leading-relaxed pt-1.5 font-sans">
                  *Use <strong>ELEGANZAGOLD</strong> (10% flat) or <strong>BRIDAL20</strong> (20% flat on wedding sarees).
                </p>
              </form>
            )}
          </div>

          {/* Pricing breakdowns */}
          <div className="border-t border-[#EAD0A1] pt-4 space-y-2.5 font-sans text-xs">
            <div className="flex justify-between text-neutral-500">
              <span>Cart Subtotal</span>
              <span className="font-mono">₹{subtotal.toLocaleString('en-IN')}</span>
            </div>

            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Voucher Savings ({activeCoupon?.code})</span>
                <span className="font-mono">- ₹{discountAmount.toLocaleString('en-IN')}</span>
              </div>
            )}

            <div className="flex justify-between text-neutral-500">
              <span>Standard Insured Shipping</span>
              <span className="font-mono">
                {shippingFee === 0 ? <strong className="text-emerald-700 uppercase">FREE Delivery</strong> : `₹${shippingFee}`}
              </span>
            </div>

            <div className="border-t border-[#EAD0A1] pt-3 flex justify-between items-baseline">
              <span className="font-serif font-semibold text-sm text-[#4A0E1C]">Grand Bill Total</span>
              <span className="font-mono font-bold text-lg text-[#4A0E1C]">
                ₹{finalTotal.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Error messages if any */}
          {errorMsg && (
            <p className="bg-red-50 border border-red-200 text-red-600 rounded p-3 font-semibold mt-4">
              {errorMsg}
            </p>
          )}

          {/* Submit buttons */}
          <button
            onClick={handleSubmitOrder}
            disabled={submitting}
            className="w-full bg-[#4A0E1C] hover:bg-[#601224] text-[#EAD0A1] border border-[#EAD0A1] py-4 rounded text-sm font-bold uppercase tracking-widest cursor-pointer shadow-md transition-all flex items-center justify-center gap-2 mt-4"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Processing Royal Escrow...</span>
              </>
            ) : (
              <span>Place Your Escrow Order</span>
            )}
          </button>

          <div className="flex justify-center items-center gap-1 text-[10px] text-neutral-400 font-sans pt-1">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>Encrypted Secured SSL Checkout Gateway</span>
          </div>

        </div>

      </div>

    </div>
  );
}
