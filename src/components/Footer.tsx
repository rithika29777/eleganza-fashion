/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Phone, Mail, MapPin, MessageSquare, ArrowRight, CheckCircle2 } from 'lucide-react';

interface FooterProps {
  setCurrentPage: (page: string) => void;
}

export default function Footer({ setCurrentPage }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  const whatsappMessage = encodeURIComponent(
    'Hello Eleganza Fashion, I am interested in viewing your luxury sarees and designer bridal lehengas. Please connect me with a style consultant.'
  );

  return (
    <footer id="eleganza-footer" className="bg-[#1C050B] text-neutral-300 pt-16 pb-8 border-t-2 border-[#C5A059] font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
          
          {/* Column 1: Brand Story */}
          <div className="space-y-4">
            <h2 className="text-2xl font-serif tracking-widest text-[#EAD0A1]">
              ELEGANZA
            </h2>
            <p className="text-xs text-neutral-400 tracking-[0.2em] uppercase font-sans -mt-3 font-medium">
              Luxury Fashion
            </p>
            <p className="text-xs leading-relaxed text-neutral-400 font-sans pt-2">
              Coimbatore’s finest luxury fashion house, specializing in exquisite handloom sarees, bespoke bridal wear, and designer bridal lehengas crafted for royal ethnic perfection.
            </p>
            
            {/* WhatsApp Contact Action */}
            <div className="pt-4">
              <a
                id="footer-whatsapp-btn"
                href={`https://wa.me/919488149176?text=${whatsappMessage}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1EBE57] text-white text-xs font-semibold py-2 px-4 rounded shadow transition-all"
              >
                <MessageSquare className="h-4 w-4" />
                <span>Chat with Stylist</span>
              </a>
            </div>
          </div>

          {/* Column 2: Quick Shop Links */}
          <div className="space-y-4">
            <h3 className="text-sm uppercase tracking-widest text-[#EAD0A1] font-semibold">
              Collections
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => setCurrentPage('shop')} className="hover:text-[#EAD0A1] transition-colors text-left">
                  Bridal Kanchipuram Sarees
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentPage('shop')} className="hover:text-[#EAD0A1] transition-colors text-left">
                  Designer Silk Sarees
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentPage('shop')} className="hover:text-[#EAD0A1] transition-colors text-left">
                  Royal Bridal Lehengas
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentPage('shop')} className="hover:text-[#EAD0A1] transition-colors text-left">
                  Grand Party Wear Velvet Suits
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentPage('shop')} className="hover:text-[#EAD0A1] transition-colors text-left">
                  Traditional Ethnic Outfits
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact & Boutique Info */}
          <div className="space-y-4">
            <h3 className="text-sm uppercase tracking-widest text-[#EAD0A1] font-semibold">
              The Boutique
            </h3>
            <ul className="space-y-3.5 text-xs">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-[#C5A059] shrink-0 mt-0.5" />
                <span className="leading-relaxed text-neutral-400">
                  36/F, Thilagar 2nd Street,<br />
                  SN Palayam, Coimbatore - 641007,<br />
                  Tamil Nadu, India
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-[#C5A059] shrink-0" />
                <a href="tel:+919488149176" className="hover:text-[#EAD0A1] text-neutral-400 transition-colors">
                  +91 94881 49176
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[#C5A059] shrink-0" />
                <a href="mailto:rithika94881@gmail.com" className="hover:text-[#EAD0A1] text-neutral-400 transition-colors break-all">
                  rithika94881@gmail.com
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Newsletter */}
          <div className="space-y-4">
            <h3 className="text-sm uppercase tracking-widest text-[#EAD0A1] font-semibold">
              Privé Newsletter
            </h3>
            <p className="text-xs leading-relaxed text-neutral-400">
              Subscribe to unlock private sales, invitations to seasonal boutique launches, and bespoke bridal trend forecasts.
            </p>
            
            {subscribed ? (
              <div className="flex items-center gap-2 text-[#25D366] text-xs font-medium bg-[#25D366]/10 p-2.5 rounded border border-[#25D366]/20">
                <CheckCircle2 className="h-4 w-4" />
                <span>You have been added to our Prive List.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col space-y-2">
                <div className="relative">
                  <input
                    type="email"
                    required
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#2C1017] border border-[#C5A059]/40 rounded py-2.5 pl-3 pr-10 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                  />
                  <button type="submit" className="absolute right-2.5 top-2.5 text-[#C5A059] hover:text-white transition-colors">
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            )}
          </div>

        </div>

        {/* Divider & Copy Bar */}
        <div className="mt-12 pt-8 border-t border-[#C5A059]/20 text-center text-[10px] text-neutral-500 tracking-wider">
          <p>© 2026 ELEGANZA FASHION. ALL RIGHTS RESERVED. SECURE CHECKOUT ENABLED.</p>
          <p className="mt-1 text-[#C5A059]/60">Handcrafted Bridal Heritage & Elite Couture</p>
        </div>
      </div>
    </footer>
  );
}
