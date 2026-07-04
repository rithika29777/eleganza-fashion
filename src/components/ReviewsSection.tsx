/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Star, MessageSquare, ShieldAlert } from 'lucide-react';
import { Review, User } from '../types';

interface ReviewsSectionProps {
  productId: string;
  reviews: Review[];
  currentUser: User | null;
  onReviewSubmitted: (updatedReviews: Review[], averageRating: number) => void;
  token: string | null;
}

export default function ReviewsSection({
  productId,
  reviews = [],
  currentUser,
  onReviewSubmitted,
  token,
}: ReviewsSectionProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [hoveredStar, setHoveredStar] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setErrorMessage('Please log in first to submit a product review.');
      return;
    }
    if (!comment.trim()) {
      setErrorMessage('Please input a review comment.');
      return;
    }

    setSubmitting(true);
    setErrorMessage('');

    try {
      const res = await fetch(`/api/products/${productId}/review`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ rating, comment })
      });

      const data = await res.json();
      if (res.ok && data.product) {
        onReviewSubmitted(data.product.reviews, data.product.rating);
        setComment('');
        setRating(5);
      } else {
        setErrorMessage(data.error || 'Failed to submit review');
      }
    } catch (err) {
      console.error(err);
      setErrorMessage('Failed to submit review due to connection issues.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 font-sans text-xs">
      
      {/* Title */}
      <h3 className="font-serif text-base text-[#4A0E1C] font-semibold tracking-wide border-b border-neutral-100 pb-2.5 flex items-center gap-1.5">
        <MessageSquare className="h-4.5 w-4.5 text-[#C5A059]" /> Customer Consultations & Reviews ({reviews.length})
      </h3>

      {/* Review list */}
      <div className="space-y-4">
        {reviews.length > 0 ? (
          reviews.map((rev) => (
            <div key={rev.id} className="bg-white border border-[#EAD0A1]/40 rounded-lg p-4 space-y-1.5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#4A0E1C]">{rev.userName}</span>
                <span className="text-[10px] text-neutral-400">{new Date(rev.createdAt).toLocaleDateString()}</span>
              </div>

              {/* Stars */}
              <div className="flex text-[#C5A059]">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`h-3 w-3 ${idx < rev.rating ? 'fill-[#C5A059]' : 'text-neutral-200'}`}
                  />
                ))}
              </div>

              {/* Comment */}
              <p className="text-neutral-700 leading-relaxed text-xs">
                {rev.comment}
              </p>
            </div>
          ))
        ) : (
          <p className="text-neutral-400 italic">No reviews yet for this designer garment. Be the first to share your experience!</p>
        )}
      </div>

      {/* Submission Form */}
      <div className="bg-[#FCF9F2]/80 border border-[#EAD0A1] rounded-lg p-5">
        <h4 className="font-serif text-sm font-semibold text-[#4A0E1C] mb-3">
          Leave Your Testimony
        </h4>

        {token ? (
          <form onSubmit={handleSubmitReview} className="space-y-4 text-xs text-neutral-600">
            {errorMessage && (
              <p className="text-red-600 font-bold bg-red-50 p-2.5 rounded flex items-center gap-1.5 border border-red-200">
                <ShieldAlert className="h-4 w-4" /> {errorMessage}
              </p>
            )}

            {/* Stars selection */}
            <div>
              <label className="block font-bold mb-1.5 uppercase text-neutral-400 tracking-wider">Your Rating</label>
              <div className="flex gap-1 text-[#C5A059]">
                {Array.from({ length: 5 }).map((_, idx) => {
                  const starVal = idx + 1;
                  return (
                    <button
                      type="button"
                      key={starVal}
                      onClick={() => setRating(starVal)}
                      onMouseEnter={() => setHoveredStar(starVal)}
                      onMouseLeave={() => setHoveredStar(null)}
                      className="p-0.5 focus:outline-none cursor-pointer"
                    >
                      <Star
                        className={`h-6 w-6 transition-all ${
                          starVal <= (hoveredStar ?? rating) ? 'fill-[#C5A059]' : 'text-neutral-200'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Comment Area */}
            <div>
              <label className="block font-bold mb-1.5 uppercase text-neutral-400 tracking-wider">Detailed Feedback</label>
              <textarea
                required
                rows={3}
                placeholder="Share your experience regarding fabric silkiness, zari embroidery density, fit, boutique drape assistance, and overall style."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full bg-white border border-[#EAD0A1]/60 rounded p-2.5 text-neutral-800 text-xs focus:outline-none focus:border-[#4A0E1C]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="bg-[#4A0E1C] hover:bg-[#601224] text-[#EAD0A1] border border-[#EAD0A1] py-2 px-5 rounded font-semibold uppercase tracking-wider cursor-pointer shadow-xs"
            >
              {submitting ? 'Submitting Testimony...' : 'Publish Review'}
            </button>
          </form>
        ) : (
          <div className="p-4 border border-dashed border-[#EAD0A1] text-center text-neutral-400 rounded">
            You must be logged in as a registered customer to submit reviews.
          </div>
        )}
      </div>

    </div>
  );
}
