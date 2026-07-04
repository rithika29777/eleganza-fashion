/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, Loader2, ArrowRight, Palette, RefreshCw } from 'lucide-react';
import { Product } from '../types';

interface AIStylistProps {
  products: Product[];
  onSelectProduct: (productId: string) => void;
  wishlistProductIds: string[];
}

export default function AIStylist({ products, onSelectProduct, wishlistProductIds }: AIStylistProps) {
  const [occasion, setOccasion] = useState('Bridal & Wedding');
  const [colors, setColors] = useState('Maroon & Royal Gold');
  const [budget, setBudget] = useState('30000');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [recommendation, setRecommendation] = useState<{
    stylingAdvice: string;
    recommendedProductIds: string[];
    colorPaletteSuggestion: string[];
  } | null>(null);

  const occasions = [
    'Bridal & Wedding',
    'Reception & Cocktail Party',
    'Festive Celebrations',
    'Designer Evening Party Wear',
    'Traditional Temple Wear',
  ];

  const colorOptions = [
    'Maroon & Royal Gold',
    'Crimson Red & Antique Gold',
    'Ivory Champagne & Pastel Gold',
    'Deep Wine & Emerald Green',
    'Teal Blue & Indigo Violet',
  ];

  const loadingSteps = [
    'Consulting Eleganza’s master royal style book...',
    'Analyzing Kanchipuram silk weaving and drape alignment...',
    'Curating metallic gold zari border pairings...',
    'Assembling custom jewelry and luxury accessory recommendations...',
    'Polishing your bespoke Indian couture advisory report...',
  ];

  const triggerLoaderMessages = () => {
    let index = 0;
    setLoadingMessage(loadingSteps[0]);
    const interval = setInterval(() => {
      index++;
      if (index < loadingSteps.length) {
        setLoadingMessage(loadingSteps[index]);
      } else {
        clearInterval(interval);
      }
    }, 1800);
    return interval;
  };

  const handleGetRecommendations = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setRecommendation(null);
    const interval = triggerLoaderMessages();

    try {
      const prefText = `Occasion: ${occasion}, Preferred Colors: ${colors}, Styling notes: ${notes || 'Looking for elegant boutique suggestions.'}`;
      const response = await fetch('/api/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preferences: prefText,
          wishlistProductIds,
          budget,
        }),
      });

      const data = await response.json();
      setRecommendation(data);
    } catch (err) {
      console.error('Error getting recommendations', err);
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  // Find actual products that match recommended IDs
  const recommendedProducts = products.filter((p) =>
    recommendation?.recommendedProductIds?.includes(p.id)
  );

  return (
    <div className="bg-[#FCF9F2] border border-[#EAD0A1] rounded-xl p-6 sm:p-8 shadow-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-[#4A0E1C] p-2 rounded-lg text-[#EAD0A1]">
          <Sparkles className="h-6 w-6 animate-pulse" />
        </div>
        <div>
          <h2 className="font-serif text-2xl text-[#4A0E1C] tracking-wide font-medium">
            Eleganza AI Personal Stylist
          </h2>
          <p className="text-xs text-neutral-500 font-sans mt-0.5">
            Bespoke wardrobe recommendations curated powered by Gemini AI
          </p>
        </div>
      </div>

      {!recommendation && !loading && (
        <form onSubmit={handleGetRecommendations} className="space-y-6 font-sans">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Occasion Selector */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A0E1C] mb-2">
                Occasion / Style Mode
              </label>
              <select
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                className="w-full bg-white border border-[#EAD0A1] rounded-md py-2.5 px-3.5 text-xs text-[#4A0E1C] focus:outline-none focus:ring-1 focus:ring-[#4A0E1C]"
              >
                {occasions.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>

            {/* Colors Selector */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A0E1C] mb-2">
                Color Preferences
              </label>
              <select
                value={colors}
                onChange={(e) => setColors(e.target.value)}
                className="w-full bg-white border border-[#EAD0A1] rounded-md py-2.5 px-3.5 text-xs text-[#4A0E1C] focus:outline-none focus:ring-1 focus:ring-[#4A0E1C]"
              >
                {colorOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Budget Range */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A0E1C] mb-2 flex justify-between">
                <span>Maximum Wardrobe Budget</span>
                <span className="font-mono text-[#4A0E1C] font-bold">
                  ₹{Number(budget).toLocaleString('en-IN')}
                </span>
              </label>
              <input
                type="range"
                min="10000"
                max="100000"
                step="5000"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full accent-[#4A0E1C]"
              />
              <div className="flex justify-between text-[10px] text-neutral-400 font-mono mt-1">
                <span>₹10,000 (Silk Basics)</span>
                <span>₹50,000 (Premium Banarasi)</span>
                <span>₹1,00,000 (Elite Bridal Custom)</span>
              </div>
            </div>

            {/* Custom Notes */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A0E1C] mb-2">
                Style Notes & Special Wishes (Optional)
              </label>
              <textarea
                placeholder="Examples: 'Looking for a heavy border pink saree with minimal chest embroidery' or 'Need a lehenga that complements antique kundan gold jewelry.'"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-white border border-[#EAD0A1] rounded-md py-2.5 px-3.5 text-xs text-[#4A0E1C] focus:outline-none focus:ring-1 focus:ring-[#4A0E1C]"
              />
            </div>

          </div>

          <button
            type="submit"
            className="w-full bg-[#4A0E1C] hover:bg-[#601224] text-[#EAD0A1] border border-[#EAD0A1] py-3.5 px-6 rounded-md text-sm font-semibold uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-[#EAD0A1]" />
            <span>Consult AI Stylist</span>
          </button>
        </form>
      )}

      {/* Loading Screen */}
      {loading && (
        <div className="py-12 flex flex-col items-center justify-center text-center font-sans">
          <Loader2 className="h-10 w-10 text-[#4A0E1C] animate-spin mb-4" />
          <h3 className="text-sm font-serif font-semibold text-[#4A0E1C] tracking-wide">
            Assembling Royal Consultation Profile
          </h3>
          <p className="text-xs text-[#C5A059] mt-2 font-medium max-w-sm italic">
            "{loadingMessage}"
          </p>
        </div>
      )}

      {/* Recommendations Results Dashboard */}
      {recommendation && !loading && (
        <div className="space-y-6 font-sans">
          
          {/* Custom Advisory text */}
          <div className="bg-white border border-[#EAD0A1] rounded-lg p-5 sm:p-6 shadow-xs">
            <h3 className="text-xs font-bold uppercase text-[#C5A059] tracking-widest flex items-center gap-1.5 mb-3">
              <Palette className="h-4 w-4" /> Bespoke Styling Advice
            </h3>
            <p className="text-sm text-neutral-700 leading-relaxed italic font-serif">
              "{recommendation.stylingAdvice}"
            </p>

            {/* Suggested Color Palette Swatches */}
            {recommendation.colorPaletteSuggestion && (
              <div className="mt-5 pt-4 border-t border-neutral-100">
                <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-2.5">
                  Suggested Royal Palette
                </p>
                <div className="flex flex-wrap gap-3">
                  {recommendation.colorPaletteSuggestion.map((color, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 bg-[#FCF9F2] border border-[#EAD0A1] py-1 px-2.5 rounded-full text-[10px] font-medium text-[#4A0E1C]">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#4A0E1C]" style={{
                        backgroundColor: 
                          color.toLowerCase().includes('gold') ? '#D4AF37' :
                          color.toLowerCase().includes('maroon') ? '#5E1224' :
                          color.toLowerCase().includes('wine') ? '#722F37' :
                          color.toLowerCase().includes('red') ? '#B22222' :
                          color.toLowerCase().includes('ivory') ? '#FFFFF0' :
                          color.toLowerCase().includes('emerald') ? '#046307' : '#4A0E1C'
                      }} />
                      <span>{color}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Curated Product Matches */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#4A0E1C] mb-4">
              Curated Garments from Eleganza catalog
            </h4>
            
            {recommendedProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {recommendedProducts.map((p) => {
                  const finalPrice = Math.round(p.price * (1 - p.discount / 100));
                  return (
                    <div
                      key={p.id}
                      onClick={() => onSelectProduct(p.id)}
                      className="group cursor-pointer bg-white border border-[#EAD0A1] rounded-lg p-3 flex flex-col justify-between hover:shadow-md hover:border-[#4A0E1C] transition-all"
                    >
                      <div>
                        <div className="aspect-3/4 overflow-hidden rounded mb-3 bg-neutral-100">
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-103 transition-transform"
                          />
                        </div>
                        <p className="text-[9px] uppercase tracking-wider text-[#C5A059] font-semibold mb-0.5">
                          {p.category}
                        </p>
                        <h5 className="font-serif text-xs text-[#4A0E1C] tracking-wide font-semibold line-clamp-1">
                          {p.name}
                        </h5>
                      </div>

                      <div className="flex items-baseline justify-between mt-3">
                        <span className="text-xs font-bold text-[#4A0E1C] font-mono">
                          ₹{finalPrice.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] text-[#C5A059] hover:underline flex items-center gap-0.5">
                          <span>View Detail</span> <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-6 bg-white border border-[#EAD0A1]/60 rounded text-neutral-500 text-xs font-sans">
                No stock matches currently found. Refresh for similar options.
              </div>
            )}
          </div>

          {/* Reset button */}
          <div className="flex justify-center pt-2">
            <button
              onClick={() => setRecommendation(null)}
              className="inline-flex items-center gap-1.5 text-xs text-[#4A0E1C] hover:text-[#C5A059] font-semibold transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Get New Recommendation</span>
            </button>
          </div>

        </div>
      )}
    </div>
  );
}
