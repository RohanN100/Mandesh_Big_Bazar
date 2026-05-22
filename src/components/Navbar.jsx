import React, { useState } from 'react';
import { ShoppingCart, User, Search, Menu, LogOut, Gift, X, ChevronRight, LayoutDashboard } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { cartCount, setIsCartOpen } = useCart();
  const { user, setIsLoginOpen, logout, setIsRewardsOpen, setIsLogoutConfirmOpen } = useAuth();
  
  const isActive = (path) => location.pathname === path ? 'text-[#2b5c3f] font-bold border-b-2 border-[#2b5c3f]' : 'text-gray-600 hover:text-[#2b5c3f]';

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'My Orders', path: '/orders' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <header className="sticky top-0 z-50 glass border-b border-white/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo Section */}
          <Link to="/" className="flex-shrink-0 flex items-center gap-2 cursor-pointer z-50">
            <div className="w-8 h-8 rounded-full bg-[#f59e0b] flex items-center justify-center text-white font-black text-xl shadow-lg shadow-orange-200">
              M
            </div>
            <span className="font-black text-xl text-[#2b5c3f] tracking-tighter whitespace-nowrap">
              Mandesh
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex ml-8 space-x-6">
            {navLinks.map((link) => (
              <Link 
                key={link.path} 
                to={link.path} 
                className={`${isActive(link.path)} transition-all duration-300 py-1 font-bold text-sm uppercase tracking-widest`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Search Bar - Desktop */}
          <div className="hidden md:flex flex-1 max-w-xl px-8 relative">
            <div className="relative w-full">
              <input 
                type="text" 
                placeholder="Search premium staples..." 
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#f59e0b] focus:border-transparent transition-all shadow-sm bg-gray-50/50 focus:bg-white text-sm font-medium"
              />
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            </div>
          </div>

           {/* Right Actions */}
           <div className="flex items-center space-x-4 md:space-x-6">
            <button className="text-gray-600 hover:text-[#2b5c3f] transition-colors md:hidden">
              <Search className="h-5 w-5" />
            </button>
            
            <div className="hidden sm:flex items-center gap-4">
              {!user ? (
                <button 
                  onClick={() => setIsLoginOpen(true)}
                  className="text-gray-600 hover:text-[#2b5c3f] transition-all flex items-center gap-2 font-bold text-xs uppercase tracking-tight"
                >
                  <User className="h-5 w-5" />
                  <span>Log In</span>
                </button>
              ) : (
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setIsRewardsOpen(true)}
                    className="flex items-center gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 px-4 py-2 rounded-xl text-white hover:shadow-lg hover:shadow-orange-200 transition-all group overflow-hidden"
                  >
                      <Gift className="w-4 h-4 animate-pulse" />
                      <span className="text-[10px] font-black uppercase tracking-widest hidden lg:block">Rewards</span>
                  </button>

                  {user.isAdmin && (
                    <Link 
                      to="/admin"
                      className="flex items-center gap-2 bg-[#2b5c3f] px-4 py-2 rounded-xl text-white hover:bg-[#1f422e] transition-all group shadow-md shadow-green-100"
                    >
                       <LayoutDashboard className="w-4 h-4" />
                       <span className="text-[10px] font-black uppercase tracking-widest hidden lg:block">Admin Panel</span>
                    </Link>
                  )}

                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-green-100 text-[#2b5c3f] rounded-xl flex items-center justify-center text-xs font-black uppercase shadow-sm border border-green-200">
                       {user?.name?.substring(0, 2) || "US"}
                    </div>
                    <button onClick={() => setIsLogoutConfirmOpen(true)} className="text-gray-400 hover:text-red-500 transition-colors" title="Logout">
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button 
              onClick={() => setIsCartOpen(true)}
              className="text-gray-600 hover:text-[#2b5c3f] transition-all relative flex items-center group bg-white p-2 rounded-xl border border-gray-100 shadow-sm"
            >
              <ShoppingCart className="h-5 w-5 group-hover:scale-110 transition-transform" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#f59e0b] text-white text-[9px] font-black px-1.5 py-0.5 rounded-full shadow-lg animate-scale-in">
                  {cartCount}
                </span>
              )}
            </button>
            
            {/* Hamburger Menu Toggle - MOBILE ONLY */}
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-[#2b5c3f] hover:bg-green-50 p-2 rounded-xl transition-all md:hidden z-[110]"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE NAVIGATION OVERLAY */}
      <div className={`fixed inset-0 bg-white z-[100] md:hidden transition-all duration-500 ease-in-out ${
         isMobileMenuOpen ? 'opacity-100 pointer-events-auto translate-y-0' : 'opacity-0 pointer-events-none -translate-y-full'
      }`}>
         <div className="flex flex-col h-full pt-24 pb-12 px-6">
            <div className="space-y-4 mb-12">
               <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mb-6">Navigation</p>
               {navLinks.map((link) => (
                  <Link 
                     key={link.path} 
                     to={link.path} 
                     onClick={() => setIsMobileMenuOpen(false)}
                     className={`flex items-center justify-between text-2xl font-black tracking-tighter py-4 border-b border-gray-100 ${
                        location.pathname === link.path ? 'text-[#2b5c3f]' : 'text-gray-800'
                     }`}
                  >
                     {link.name}
                     <ChevronRight className={`w-6 h-6 ${location.pathname === link.path ? 'text-[#2b5c3f]' : 'text-gray-300'}`} />
                  </Link>
               ))}
            </div>

            <div className="mt-auto space-y-6">
               <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Account Actions</p>
               {!user ? (
                  <button 
                     onClick={() => { setIsLoginOpen(true); setIsMobileMenuOpen(false); }}
                     className="w-full bg-[#2b5c3f] text-white py-5 rounded-[2rem] font-black text-sm uppercase tracking-widest shadow-xl shadow-green-100 flex items-center justify-center gap-3"
                  >
                     <User className="w-5 h-5" /> Log In to Mandesh
                  </button>
               ) : (
                  <div className="space-y-4">
                      <button 
                         onClick={() => { setIsRewardsOpen(true); setIsMobileMenuOpen(false); }}
                         className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white py-5 rounded-[2rem] font-black text-sm uppercase tracking-widest shadow-xl shadow-orange-100 flex items-center justify-center gap-3"
                      >
                         <Gift className="w-5 h-5" /> View Diwali Rewards
                      </button>

                      {user.isAdmin && (
                        <Link 
                           to="/admin"
                           onClick={() => setIsMobileMenuOpen(false)}
                           className="w-full bg-[#2b5c3f] text-white py-5 rounded-[2rem] font-black text-sm uppercase tracking-widest shadow-xl shadow-green-100 flex items-center justify-center gap-3"
                        >
                           <LayoutDashboard className="w-5 h-5" /> Admin Dashboard
                        </Link>
                      )}
                     <div className="flex items-center justify-between p-4 bg-gray-50 rounded-3xl border border-gray-100">
                        <div className="flex items-center gap-3">
                           <div className="w-12 h-12 bg-white text-[#2b5c3f] rounded-2xl flex items-center justify-center text-sm font-black border border-gray-200">
                              {user?.name?.substring(0, 2)?.toUpperCase() || "US"}
                           </div>
                           <div>
                              <p className="text-sm font-black text-gray-900">{user.name}</p>
                              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active Session</p>
                           </div>
                        </div>
                        <button onClick={() => { setIsLogoutConfirmOpen(true); setIsMobileMenuOpen(false); }} className="text-red-500 p-2 hover:bg-red-50 rounded-xl transition-all">
                           <LogOut className="w-6 h-6" />
                        </button>
                     </div>
                  </div>
               )}
            </div>
         </div>
      </div>
    </header>
  );
}
