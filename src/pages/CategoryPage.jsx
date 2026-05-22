import React, { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronRight, Filter, X, Loader2 } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import api from '../services/api';

// Backend handles price ranges dynamically now

export default function CategoryPage() {
  const { categoryId } = useParams();
  const [showFilters, setShowFilters] = useState(true);
  const [selectedBrands, setSelectedBrands] = useState([]);
  
  // New Filter & Sort State
  const [minPriceInput, setMinPriceInput] = useState(0);
  const [maxPriceInput, setMaxPriceInput] = useState(1000);
  const [appliedMinPrice, setAppliedMinPrice] = useState(null);
  const [appliedMaxPrice, setAppliedMaxPrice] = useState(null);
  const [sortOption, setSortOption] = useState(''); // '' | 'price-asc' | 'price-desc'

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  // Fetch categories independently
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const catsData = await api.getCategories();
        setCategories(Array.isArray(catsData) ? catsData : []);
      } catch (error) {
        console.error('Failed to load categories:', error);
      }
    };
    fetchCats();
  }, [categoryId]);

  // Load Products with Pagination and Filters
  const loadProducts = async (currentPage, isNewFilter) => {
    setLoading(true);
    try {
      const filters = {
        sortBy: sortOption.startsWith('price') ? 'price' : undefined,
        sortDir: sortOption === 'price-asc' ? 'asc' : sortOption === 'price-desc' ? 'desc' : undefined,
        minPrice: appliedMinPrice,
        maxPrice: appliedMaxPrice,
        page: currentPage,
        size: 12
      };

      const prodsData = await api.getProductsByCategory(categoryId, filters);
      
      // If the backend returns fewer products than requested, it's the last page
      if (prodsData.length < 12) {
        setHasMore(false);
      } else {
        setHasMore(true);
      }

      if (isNewFilter) {
        setProducts(prodsData);
      } else {
        setProducts(prev => [...prev, ...prodsData]);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Reset page and reload when category or filters change
    setPage(0);
    loadProducts(0, true);
  }, [categoryId, sortOption, appliedMinPrice, appliedMaxPrice]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    loadProducts(nextPage, false);
  };

  const categoryInfo = useMemo(() => 
    categories.find(c => String(c.id || c._id) === String(categoryId)), 
  [categories, categoryId]);

  const rawProducts = useMemo(() => {
    // Filter on frontend in case the backend returns all active products instead of filtering by query param
    return products.filter(p => String(p.categoryId) === String(categoryId));
  }, [products, categoryId]);

  // Extract unique brands dynamically
  const availableBrands = useMemo(() => {
    const brands = new Set();
    rawProducts.forEach(p => {
      if (p.brand) brands.add(p.brand);
    });
    return Array.from(brands);
  }, [rawProducts]);

  const filteredProducts = useMemo(() => {
    return rawProducts.filter(p => {
      // Check Brand Match (Backend already handled Price & Sort)
      const brandMatch = selectedBrands.length === 0 || (p.brand && selectedBrands.includes(p.brand));
      return brandMatch;
    });
  }, [rawProducts, selectedBrands]);

  const toggleFilter = (id, currentList, setter) => {
    if (currentList.includes(id)) {
      setter(currentList.filter(item => item !== id));
    } else {
      setter([...currentList, id]);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-[#2b5c3f] animate-spin" />
          <p className="text-gray-500 font-medium animate-pulse">Loading amazing products...</p>
        </div>
      </div>
    );
  }

  if (!categoryInfo) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-16 bg-gray-50">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-6">
           <X className="w-10 h-10 text-red-400" />
        </div>
        <h2 className="text-2xl font-black text-gray-900 mb-2">Category Not Found</h2>
        <p className="text-gray-500 mb-8 max-w-xs text-center">We couldn't find the category you're looking for. It might have been moved or deleted.</p>
        <Link to="/" className="px-8 py-3 bg-[#2b5c3f] text-white rounded-2xl font-bold hover:bg-[#1f422e] transition-all shadow-lg active:scale-95">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen pb-16 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <nav className="flex text-sm text-gray-500 mb-4">
            <Link to="/" className="hover:text-[#2b5c3f]">Home</Link>
            <ChevronRight className="w-4 h-4 mx-2" />
            <span className="text-gray-900 font-medium">{categoryInfo.name}</span>
          </nav>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 rounded-xl ${categoryInfo.color || 'bg-green-50'} p-2 flex items-center justify-center`}>
                <img src={categoryInfo.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=150'} className="rounded-lg object-cover w-full h-full" alt="" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{categoryInfo.name}</h1>
                <p className="text-gray-500">{filteredProducts.length} items found</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <select 
                value={sortOption} 
                onChange={(e) => setSortOption(e.target.value)}
                className="bg-white border border-gray-300 text-gray-700 px-3 py-2 rounded-lg font-medium outline-none focus:border-[#2b5c3f] shadow-sm text-sm"
              >
                <option value="">Sort by Relevance</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
              {/* Toggle Filters Button */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-lg font-medium transition-colors shadow-sm text-sm"
              >
                <Filter className="w-4 h-4" />
                {showFilters ? 'Hide Filters' : 'Show Filters'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 flex-grow flex gap-8 w-full">

        {/* Sidebar Filter Component */}
        {showFilters && (
          <aside className="w-64 flex-shrink-0 animate-fade-in-up">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 space-y-8 sticky top-24">

              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg text-gray-900">Filters</h3>
                {(selectedBrands.length > 0 || appliedMaxPrice || appliedMinPrice) && (
                  <button
                    onClick={() => { 
                      setSelectedBrands([]); 
                      setAppliedMinPrice(null);
                      setAppliedMaxPrice(null);
                      setMinPriceInput(0);
                      setMaxPriceInput(1000);
                    }}
                    className="text-xs font-semibold text-red-500 flex items-center hover:underline"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Price Filter (Backend Integrated) */}
              <div>
                <h4 className="font-semibold text-sm text-gray-800 mb-3 border-b pb-2">Price Filter</h4>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-gray-500 font-medium flex justify-between">
                      <span>Max Price</span>
                      <span className="font-bold text-[#2b5c3f]">₹{maxPriceInput}</span>
                    </label>
                    <input 
                      type="range" 
                      min="0" 
                      max="5000" 
                      step="50"
                      value={maxPriceInput} 
                      onChange={(e) => setMaxPriceInput(e.target.value)}
                      className="w-full accent-[#2b5c3f] mt-2 cursor-pointer"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                       <label className="text-[10px] uppercase font-bold text-gray-400">Min</label>
                       <input type="number" value={minPriceInput} onChange={e => setMinPriceInput(e.target.value)} className="w-full px-2 py-1.5 border border-gray-200 rounded focus:border-[#2b5c3f] outline-none text-sm font-medium" />
                    </div>
                    <span className="text-gray-300 mt-4">-</span>
                    <div className="flex-1">
                       <label className="text-[10px] uppercase font-bold text-gray-400">Max</label>
                       <input type="number" value={maxPriceInput} onChange={e => setMaxPriceInput(e.target.value)} className="w-full px-2 py-1.5 border border-gray-200 rounded focus:border-[#2b5c3f] outline-none text-sm font-medium" />
                    </div>
                  </div>
                  <button 
                    onClick={() => { setAppliedMinPrice(minPriceInput); setAppliedMaxPrice(maxPriceInput); }}
                    className="w-full bg-[#f59e0b] hover:bg-yellow-500 text-white font-bold py-2 rounded-lg shadow-sm transition-colors text-xs tracking-wider uppercase"
                  >
                    Apply Filter
                  </button>
                </div>
              </div>

              {/* Brands Filter */}
              {availableBrands.length > 0 && (
                <div>
                  <h4 className="font-semibold text-sm text-gray-800 mb-3 border-b pb-2">Brands</h4>
                  <div className="space-y-2 mb-4">
                    {availableBrands.map(brand => (
                      <label key={brand} className="flex items-center gap-3 cursor-pointer group">
                        <div className="relative flex items-center">
                          <input
                            type="checkbox"
                            checked={selectedBrands.includes(brand)}
                            onChange={() => toggleFilter(brand, selectedBrands, setSelectedBrands)}
                            className="w-4 h-4 border-gray-300 rounded text-[#2b5c3f] focus:ring-[#2b5c3f] cursor-pointer"
                          />
                        </div>
                        <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors uppercase tracking-wider text-xs font-medium">{brand}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </aside>
        )}

        {/* Product Grid Area */}
        <div className="flex-grow flex flex-col">
          {filteredProducts.length > 0 ? (
            <div className={`grid gap-4 md:gap-6 ${showFilters ? 'grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'}`}>
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : !loading ? (
            <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-50 mb-4">
                <X className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-medium text-gray-900 mb-2">No matching products</h3>
              <p className="text-gray-500">Try adjusting or clearing your filters to see more results.</p>
              <button
                onClick={() => { 
                  setSelectedBrands([]); 
                  setAppliedMinPrice(null);
                  setAppliedMaxPrice(null);
                  setMinPriceInput(0);
                  setMaxPriceInput(1000);
                  setSortOption('');
                }}
                className="mt-6 px-6 py-2 bg-[#f59e0b] hover:bg-yellow-500 text-white rounded-lg font-medium transition-colors shadow-sm"
              >
                Clear Filters
              </button>
            </div>
          ) : null}

          {/* Loading Indicator */}
          {loading && (
             <div className="w-full flex justify-center py-12">
                <p className="text-gray-500 animate-pulse font-medium">Loading products...</p>
             </div>
          )}

          {/* Load More Button */}
          {hasMore && !loading && filteredProducts.length > 0 && (
            <div className="mt-12 text-center pb-8">
              <button 
                onClick={handleLoadMore}
                className="border-2 border-[#2b5c3f] text-[#2b5c3f] hover:bg-[#2b5c3f] hover:text-white font-bold py-3 px-8 rounded-full transition-all"
              >
                Load More Products
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
