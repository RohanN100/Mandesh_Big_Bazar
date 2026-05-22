import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Loader2 } from 'lucide-react';
import api from '../services/api';

const COLORS = ['bg-green-50', 'bg-orange-50', 'bg-yellow-50', 'bg-pink-50', 'bg-blue-50', 'bg-red-50', 'bg-rose-50', 'bg-teal-50'];

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setError(null);
        const data = await api.getCategories();
        setCategories(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Failed to load categories:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  if (loading) {
    return (
      <div className="py-24 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-[#2b5c3f] animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <section className="py-24 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-red-50 text-red-600 p-8 rounded-3xl inline-block max-w-lg border-2 border-red-100">
            <h3 className="text-xl font-black mb-2">Notice: {error.includes('401') ? 'Authentication Required' : 'Connection Error'}</h3>
            <p className="text-sm opacity-80 mb-6 font-medium">
              The backend returned an error ({error}). <br/>
              Please ensure you are logged in and the API is running correctly.
            </p>
            <button 
              onClick={() => window.location.reload()} 
              className="px-8 py-3 bg-red-600 text-white rounded-2xl font-bold hover:bg-red-700 transition-all shadow-lg active:scale-95"
            >
              Retry Connection
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (!categories || categories.length === 0) return null;

  return (
    <section className="py-24 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-sm font-black text-[#f59e0b] uppercase tracking-[0.3em] mb-4">Quality Staples</h2>
          <p className="text-4xl font-black text-gray-900 leading-tight">Shop by <span className="text-[#2b5c3f]">Category</span></p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-8">
          {categories.map((category, idx) => (
            <Link 
              to={`/category/${category.id || category._id}`}
              key={category.id || category._id} 
              className="flex flex-col items-center group cursor-pointer transition-all duration-300 h-full"
            >
              <div className="relative mb-4">
                 {/* Decorative Circle Background */}
                 <div className={`absolute inset-0 rounded-full ${category.color || COLORS[idx % COLORS.length]} opacity-20 scale-125 blur-xl group-hover:opacity-40 transition-opacity`}></div>
                 
                 {/* Main Circular Image */}
                 <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-white shadow-xl relative z-10 group-hover:scale-110 group-hover:border-[#2b5c3f]/20 transition-all duration-500">
                    <img 
                      src={category.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=150'} 
                      alt={category.name} 
                      className="w-full h-full object-cover group-hover:rotate-3 transition-transform duration-700"
                    />
                 </div>
                 
                 {/* Floating Accent */}
                 <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center z-20 group-hover:translate-x-1 group-hover:translate-y-1 transition-transform">
                    <ChevronRight className="w-4 h-4 text-[#2b5c3f]" />
                 </div>
              </div>
              
              <h3 className="font-extrabold text-gray-800 text-sm group-hover:text-[#2b5c3f] transition-colors leading-tight text-center px-2">
                {category.name}
              </h3>
              <div className="mt-2 w-0 h-1 bg-[#2b5c3f] rounded-full group-hover:w-1/2 transition-all duration-500"></div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
