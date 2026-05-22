import React, { useState } from 'react';
import { 
  BarChart3, 
  Package, 
  ShoppingBag, 
  Users, 
  Layers,
  Settings, 
  LogOut,
  ChevronRight,
  Menu,
  X 
} from 'lucide-react';
import { Link, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AdminHome from './AdminHome';
import AdminProducts from './AdminProducts';
import AdminOrders from './AdminOrders';
import AdminUsers from './AdminUsers';
import AdminCategories from './AdminCategories';

export default function AdminDashboard() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const menuItems = [
    { title: 'Dashboard', icon: BarChart3, path: '/admin' },
    { title: 'Products', icon: Package, path: '/admin/products' },
    { title: 'Categories', icon: Layers, path: '/admin/categories' },
    { title: 'Orders', icon: ShoppingBag, path: '/admin/orders' },
    { title: 'Users', icon: Users, path: '/admin/users' },
    { title: 'Settings', icon: Settings, path: '/admin/settings' },
  ];

  const activeItem = menuItems.find(item => item.path === location.pathname) || menuItems[0];

  return (
    <div className="flex h-screen bg-gray-100 font-sans relative">
      {/* Sidebar Overlay - Mobile only */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-[45] md:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 md:relative 
        ${isSidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0 md:w-20'} 
        bg-[#2b5c3f] text-white transition-all duration-300 ease-in-out flex flex-col shadow-xl
      `}>
        <div className="p-6 flex items-center justify-between">
          <Link to="/" className={`flex items-center gap-3 ${!isSidebarOpen && 'md:justify-center w-full'}`}>
            <div className="w-8 h-8 rounded-full bg-[#f59e0b] flex items-center justify-center text-white font-black text-xl shadow-lg">
              M
            </div>
            {<span className={`font-black text-xl tracking-tighter ${!isSidebarOpen && 'md:hidden'}`}>Mandesh Admin</span>}
          </Link>
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-white/50 hover:text-white p-2">
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-grow mt-6 px-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => window.innerWidth < 768 && setIsSidebarOpen(false)}
              className={`flex items-center gap-4 p-3 rounded-xl transition-all ${
                location.pathname === item.path 
                  ? 'bg-white/10 text-[#f59e0b] font-bold shadow-inner' 
                  : 'hover:bg-white/5 text-white/70 hover:text-white'
              }`}
            >
              <item.icon className="w-5 h-5 min-w-[20px]" />
              <span className={`${!isSidebarOpen && 'md:hidden'}`}>{item.title}</span>
              {isSidebarOpen && location.pathname === item.path && <ChevronRight className="ml-auto w-4 h-4 md:block hidden" />}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button 
            onClick={logout}
            className={`flex items-center gap-4 w-full p-3 text-white/70 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all ${!isSidebarOpen && 'md:justify-center'}`}
          >
            <LogOut className="w-5 h-5 min-w-[20px]" />
            <span className={`font-bold ${!isSidebarOpen && 'md:hidden'}`}>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-grow flex flex-col overflow-hidden w-full">
        {/* Header */}
        <header className="bg-white h-16 shadow-sm flex items-center justify-between px-4 md:px-8 z-40">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg md:text-xl font-bold text-gray-800 truncate max-w-[150px] sm:max-w-none">{activeItem.title}</h1>
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-gray-900 line-clamp-1">{user?.name}</p>
              <p className="text-[10px] font-black text-[#2b5c3f] uppercase tracking-widest">{user?.role === 'Main Admin' ? 'Main Administrator' : 'Administrator'}</p>
            </div>
            <div className="w-8 h-8 md:w-10 md:h-10 bg-green-100 text-[#2b5c3f] rounded-xl flex items-center justify-center font-black border border-green-200 text-sm md:text-base">
              {user?.name?.substring(0, 2).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-grow overflow-y-auto p-4 md:p-8 custom-scrollbar">
          <Routes>
            <Route path="/" element={<AdminHome />} />
            <Route path="/products" element={<AdminProducts />} />
            <Route path="/categories" element={<AdminCategories />} />
            <Route path="/orders" element={<AdminOrders />} />
            <Route path="/users" element={<AdminUsers />} />
            <Route path="*" element={<div className="flex items-center justify-center h-full"><p className="text-gray-400 font-bold uppercase tracking-widest text-center px-4">Feature Coming Soon</p></div>} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
