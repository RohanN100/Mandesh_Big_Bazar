import React from 'react';
import { LogOut, X, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

export default function LogoutConfirm() {
  const { isLogoutConfirmOpen, setIsLogoutConfirmOpen, logout, user } = useAuth();

  if (!isLogoutConfirmOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh] px-4 font-sans">
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300"
          onClick={() => setIsLogoutConfirmOpen(false)}
        />

        {/* Modal Container */}
        <motion.div 
          initial={{ scale: 0.9, opacity: 0, y: -20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: -20 }}
          className="bg-white w-full max-w-sm rounded-[2rem] shadow-2xl overflow-hidden relative z-10 border border-red-50 flex flex-col"
        >
          {/* Header/Banner */}
          <div className="bg-red-50 p-6 flex flex-col items-center justify-center text-center">
             <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-red-500 shadow-sm border border-red-100 mb-4 animate-pulse">
                <LogOut className="w-8 h-8" />
             </div>
             <h2 className="text-xl font-black text-gray-900 tracking-tight uppercase">Confirm Logout</h2>
             <p className="text-gray-500 text-[10px] font-bold mt-1 tracking-widest uppercase opacity-70">Mandesh Kirana Session</p>
          </div>

          {/* Body */}
          <div className="p-8 text-center">
             <p className="text-gray-600 font-medium leading-relaxed">
                Hey <span className="text-[#2b5c3f] font-black">{user?.name || "there"}</span>, are you sure you want to sign out from your account?
             </p>
             <div className="mt-4 p-3 bg-orange-50 rounded-xl flex items-center gap-3 text-left border border-orange-100">
                <AlertTriangle className="w-5 h-5 text-orange-500 shrink-0" />
                <p className="text-[10px] text-orange-700 font-bold leading-tight">
                   You will need to sign in again to access your rewards and orders.
                </p>
             </div>
          </div>

          {/* Actions */}
          <div className="p-6 pt-0 flex gap-3">
             <button 
               onClick={() => setIsLogoutConfirmOpen(false)}
               className="flex-1 px-4 py-4 rounded-2xl bg-gray-100 text-gray-600 font-black text-xs uppercase tracking-widest hover:bg-gray-200 transition-all active:scale-95"
             >
                Cancel
             </button>
             <button 
               onClick={() => {
                  logout();
                  setIsLogoutConfirmOpen(false);
               }}
               className="flex-1 px-4 py-4 rounded-2xl bg-red-500 text-white font-black text-xs uppercase tracking-widest hover:bg-red-600 transition-all shadow-lg shadow-red-100 active:scale-95"
             >
                Logout
             </button>
          </div>

          {/* Close button */}
          <button 
             onClick={() => setIsLogoutConfirmOpen(false)}
             className="absolute top-4 right-4 p-2 hover:bg-black/5 rounded-full transition-all"
          >
             <X className="w-4 h-4 text-gray-400" />
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
