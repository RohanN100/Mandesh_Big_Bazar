import React, { useState, useEffect } from 'react';
import ProductCard from './ProductCard';
import api from '../services/api';

export default function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const PAGE_SIZE = 8; // Adjusting to 8 because your grid is 4 columns wide!

  const loadProducts = async (currentPage) => {
    setLoading(true);
    try {
      const newProducts = await api.getActiveProducts(currentPage, PAGE_SIZE);
      
      // If the backend returns fewer products than PAGE_SIZE, we reached the end
      if (newProducts.length < PAGE_SIZE) {
        setHasMore(false);
      }

      if (currentPage === 0) {
        setProducts(newProducts);
      } else {
        setProducts(prev => [...prev, ...newProducts]);
      }
    } catch (error) {
      console.error("Error fetching featured products:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts(0);
  }, []);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    loadProducts(nextPage);
  };

  return (
    <section id="products" className="py-24 bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Featured Products</h2>
            <p className="text-gray-500">Our highest quality picks for you today.</p>
          </div>
          <div className="hidden sm:flex gap-4">
             <button className="bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-full font-medium hover:bg-gray-50 transition-colors shadow-sm">
                Best Sellers
             </button>
             <button className="bg-gray-100/50 text-gray-500 px-4 py-2 rounded-full font-medium hover:bg-gray-100 hover:text-gray-700 transition-colors">
                New Arrivals
             </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.length > 0 ? (
            products.map((product) => (
              <ProductCard 
                key={product.id || product._id} 
                product={product} 
              />
            ))
          ) : !loading ? (
            <p className="text-gray-500 col-span-full text-center py-8">No featured products available at the moment.</p>
          ) : null}
        </div>
        
        {loading && (
          <p className="text-gray-500 text-center py-8 animate-pulse font-medium">Loading amazing products...</p>
        )}

        {hasMore && !loading && (
          <div className="mt-12 text-center">
            <button 
              onClick={handleLoadMore}
              className="border-2 border-[#2b5c3f] text-[#2b5c3f] hover:bg-[#2b5c3f] hover:text-white font-bold py-3 px-8 rounded-full transition-all"
            >
              Load More Products
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
