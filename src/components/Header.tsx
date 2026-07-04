/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShoppingBag, Heart, User as UserIcon, Menu, X, Shield, Settings, LogOut, Search } from 'lucide-react';
import { User, UserRole } from '../types';

interface HeaderProps {
  currentUser: User | null;
  onLogout: () => void;
  cartCount: number;
  wishlistCount: number;
  currentPage: string;
  setCurrentPage: (page: string) => void;
  onSearch: (query: string) => void;
}

export default function Header({
  currentUser,
  onLogout,
  cartCount,
  wishlistCount,
  currentPage,
  setCurrentPage,
  onSearch,
}: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
    setCurrentPage('shop');
    setIsMenuOpen(false);
  };

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'shop', label: 'Boutique Shop' },
    { id: 'about', label: 'Our Story' },
    { id: 'contact', label: 'Contact Us' },
  ];

  return (
    <header id="eleganza-header" className="sticky top-0 z-50 bg-[#FCF9F2] border-b border-[#EAD0A1] shadow-sm">
      {/* Top Welcome Bar */}
      <div className="bg-[#4A0E1C] text-[#EAD0A1] text-xs py-2 px-4 text-center tracking-widest font-sans font-medium uppercase">
        Complimentary Luxury Boutique Delivery Across India | Coimbatore Boutique Est. 2026
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Mobile Menu Icon */}
          <div className="flex items-center md:hidden">
            <button
              id="mobile-menu-btn"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-[#4A0E1C] p-2 hover:text-[#C5A059]"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {/* Logo & Branding */}
          <div className="flex-1 flex items-center justify-center md:justify-start">
            <div 
              onClick={() => setCurrentPage('home')} 
              className="cursor-pointer text-center md:text-left select-none group"
            >
              <h1 className="text-2xl sm:text-3xl font-serif font-semibold tracking-widest text-[#4A0E1C] group-hover:text-[#C5A059] transition-colors">
                ELEGANZA
              </h1>
              <p className="text-[9px] tracking-[0.25em] text-[#C5A059] uppercase font-sans -mt-1 font-medium">
                Luxury Fashion
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8 lg:space-x-10">
            {navLinks.map((link) => (
              <button
                id={`nav-${link.id}`}
                key={link.id}
                onClick={() => {
                  setCurrentPage(link.id);
                  onSearch(''); // Reset search
                  setSearchQuery('');
                }}
                className={`text-sm tracking-widest uppercase font-sans font-medium transition-colors pb-1 border-b-2 ${
                  currentPage === link.id
                    ? 'border-[#4A0E1C] text-[#4A0E1C]'
                    : 'border-transparent text-neutral-600 hover:text-[#4A0E1C] hover:border-[#EAD0A1]'
                }`}
              >
                {link.label}
              </button>
            ))}

            {/* Quick dashboard shortcuts based on role */}
            {currentUser && currentUser.role === UserRole.ADMIN && (
              <button
                id="nav-admin"
                onClick={() => setCurrentPage('admin')}
                className="text-sm tracking-widest uppercase font-sans font-medium text-[#C5A059] hover:text-[#4A0E1C] flex items-center gap-1"
              >
                <Shield className="h-4 w-4" /> Admin
              </button>
            )}

            {currentUser && currentUser.role === UserRole.STAFF && (
              <button
                id="nav-staff"
                onClick={() => setCurrentPage('staff')}
                className="text-sm tracking-widest uppercase font-sans font-medium text-[#C5A059] hover:text-[#4A0E1C] flex items-center gap-1"
              >
                <Settings className="h-4 w-4" /> Inventory
              </button>
            )}
          </nav>

          {/* Search, Wishlist, Cart & Profile Actions */}
          <div className="flex-1 flex items-center justify-end space-x-3 sm:space-x-5">
            
            {/* Desktop Search */}
            <form onSubmit={handleSearchSubmit} className="hidden lg:relative lg:flex items-center">
              <input
                type="text"
                placeholder="Search Kanchipuram, Lehengas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white border border-[#EAD0A1] rounded-full py-1.5 pl-4 pr-10 text-xs w-48 focus:w-64 focus:outline-none focus:ring-1 focus:ring-[#4A0E1C] text-[#4A0E1C] transition-all"
              />
              <button type="submit" className="absolute right-3 text-neutral-500 hover:text-[#4A0E1C]">
                <Search className="h-4 w-4" />
              </button>
            </form>

            {/* Wishlist Icon */}
            <button
              id="wishlist-btn"
              onClick={() => setCurrentPage('wishlist')}
              className="relative p-2 text-[#4A0E1C] hover:text-[#C5A059] transition-colors"
              title="View Wishlist"
            >
              <Heart className="h-5 w-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-[9px] font-bold leading-none text-white bg-[#C5A059] rounded-full">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart Icon */}
            <button
              id="cart-btn"
              onClick={() => setCurrentPage('cart')}
              className="relative p-2 text-[#4A0E1C] hover:text-[#C5A059] transition-colors"
              title="View Shopping Bag"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-[9px] font-bold leading-none text-white bg-[#4A0E1C] rounded-full">
                  {cartCount}
                </span>
              )}
            </button>

            {/* User Account Controls */}
            <div className="relative">
              {currentUser ? (
                <div>
                  <button
                    id="profile-dropdown-btn"
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center space-x-1 border border-[#EAD0A1] hover:border-[#4A0E1C] rounded-full py-1 px-3 bg-white text-[#4A0E1C] text-xs font-medium font-sans transition-all"
                  >
                    <UserIcon className="h-4 w-4 text-[#C5A059]" />
                    <span className="max-w-[70px] truncate hidden sm:inline">{currentUser.name.split(' ')[0]}</span>
                  </button>

                  {isProfileOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-white border border-[#EAD0A1] rounded-md shadow-lg py-1 z-50 text-xs text-[#4A0E1C] font-sans">
                      <div className="px-4 py-2 border-b border-neutral-100 bg-[#FCF9F2]">
                        <p className="font-semibold">{currentUser.name}</p>
                        <p className="text-[10px] text-neutral-500 truncate">{currentUser.email}</p>
                        <span className="mt-1 inline-block bg-[#4A0E1C] text-[#EAD0A1] px-1.5 py-0.5 text-[8px] rounded uppercase font-bold">
                          {currentUser.role}
                        </span>
                      </div>

                      {/* Role Specific Actions */}
                      {currentUser.role === UserRole.ADMIN && (
                        <button
                          onClick={() => { setCurrentPage('admin'); setIsProfileOpen(false); }}
                          className="w-full text-left px-4 py-2 hover:bg-[#FCF9F2] flex items-center gap-2 text-neutral-700"
                        >
                          <Shield className="h-3.5 w-3.5 text-[#C5A059]" /> Admin Dashboard
                        </button>
                      )}

                      {currentUser.role === UserRole.STAFF && (
                        <button
                          onClick={() => { setCurrentPage('staff'); setIsProfileOpen(false); }}
                          className="w-full text-left px-4 py-2 hover:bg-[#FCF9F2] flex items-center gap-2 text-neutral-700"
                        >
                          <Settings className="h-3.5 w-3.5 text-[#C5A059]" /> Staff Dashboard
                        </button>
                      )}

                      <button
                        onClick={() => { setCurrentPage('orders'); setIsProfileOpen(false); }}
                        className="w-full text-left px-4 py-2 hover:bg-[#FCF9F2] text-neutral-700"
                      >
                        My Order History
                      </button>

                      <button
                        id="logout-btn"
                        onClick={() => { onLogout(); setIsProfileOpen(false); }}
                        className="w-full text-left px-4 py-2 hover:bg-red-50 text-red-600 border-t border-neutral-100 flex items-center gap-2 font-medium"
                      >
                        <LogOut className="h-3.5 w-3.5" /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  id="header-login-btn"
                  onClick={() => setCurrentPage('login')}
                  className="flex items-center space-x-1.5 bg-[#4A0E1C] hover:bg-[#601224] text-[#EAD0A1] py-2 px-4 rounded-md text-xs font-sans font-medium uppercase tracking-wider transition-all shadow-sm"
                >
                  <UserIcon className="h-3.5 w-3.5" />
                  <span>Login</span>
                </button>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {isMenuOpen && (
        <div id="mobile-menu-drawer" className="md:hidden border-t border-[#EAD0A1] bg-[#FCF9F2] px-4 pt-4 pb-6 space-y-3 font-sans">
          
          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} className="relative flex items-center mb-4">
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white border border-[#EAD0A1] rounded-full py-2 pl-4 pr-10 text-xs w-full text-[#4A0E1C]"
            />
            <button type="submit" className="absolute right-3 text-neutral-500">
              <Search className="h-4 w-4" />
            </button>
          </form>

          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => {
                setCurrentPage(link.id);
                setIsMenuOpen(false);
              }}
              className={`block w-full text-left px-3 py-2 rounded-md text-sm font-medium tracking-widest uppercase ${
                currentPage === link.id
                  ? 'bg-[#4A0E1C] text-[#EAD0A1]'
                  : 'text-neutral-700 hover:bg-[#EAD0A1] hover:text-[#4A0E1C]'
              }`}
            >
              {link.label}
            </button>
          ))}

          {currentUser && currentUser.role === UserRole.ADMIN && (
            <button
              onClick={() => { setCurrentPage('admin'); setIsMenuOpen(false); }}
              className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium tracking-widest uppercase text-[#C5A059] bg-[#4A0E1C]/5"
            >
              Admin Dashboard
            </button>
          )}

          {currentUser && currentUser.role === UserRole.STAFF && (
            <button
              onClick={() => { setCurrentPage('staff'); setIsMenuOpen(false); }}
              className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium tracking-widest uppercase text-[#C5A059] bg-[#4A0E1C]/5"
            >
              Inventory Dashboard
            </button>
          )}

          {currentUser ? (
            <button
              onClick={() => { onLogout(); setIsMenuOpen(false); }}
              className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium tracking-widest uppercase text-red-600 hover:bg-red-50"
            >
              Logout
            </button>
          ) : (
            <button
              onClick={() => { setCurrentPage('login'); setIsMenuOpen(false); }}
              className="block w-full text-center py-2.5 bg-[#4A0E1C] text-[#EAD0A1] rounded-md text-sm font-medium uppercase tracking-wider"
            >
              Customer Log In
            </button>
          )}
        </div>
      )}
    </header>
  );
}
