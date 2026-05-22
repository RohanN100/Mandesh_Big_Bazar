import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Plus,
  Search,
  ToggleLeft,
  ToggleRight,
  X,
  Layers,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  MoreVertical,
  DollarSign
} from 'lucide-react';
import api from '../services/api';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: '', description: '', image: '' });
  const [revenueData, setRevenueData] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);

  const fetchData = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    try {
      const [catsData, catRevenueData] = await Promise.all([
        api.getAdminCategories(),
        api.getCategoryRevenue().catch(() => [])
      ]);

      setCategories(Array.isArray(catsData) ? catsData : []);
      setRevenueData(Array.isArray(catRevenueData) ? catRevenueData : []);

      const total = catRevenueData.reduce((acc, curr) => acc + (curr.revenue || 0), 0);
      setTotalRevenue(total);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      if (!isSilent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.addCategory(newCategory);
      setIsModalOpen(false);
      setNewCategory({ name: '', description: '', image: '' });
      fetchData(); // Refresh data
    } catch (error) {
      console.error('Failed to add category:', error);
    }
  };

  const handleToggleStatus = async (cat) => {
    const categoryId = cat.id || cat._id;
    if (!categoryId) {
      alert("Error: Category ID is missing. Cannot update status.");
      return;
    }

    // Default to active if status is missing
    const currentStatus = cat.active !== undefined ? cat.active : true;
    const newStatus = !currentStatus;

    try {
      await api.updateCategoryStatus(categoryId, newStatus);
      fetchData(true); // Silent refresh
    } catch (error) {
      alert('Failed to update status: ' + error.message);
      console.error('Status update failed:', error);
    }
  };

  const filteredCategories = categories.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-fade-in relative pb-20">
      {/* Revenue Analytics Section */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Category Health Card */}
        <div className="bg-[#2b5c3f] p-6 md:p-8 rounded-[2rem] shadow-xl text-white relative overflow-hidden group">
          <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-700">
            <TrendingUp className="w-24 h-24 md:w-36 md:h-36" />
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black text-white/50 uppercase tracking-[0.3em] mb-4">Category Health</p>
            <div className="flex flex-col gap-1">
              <h4 className="text-3xl md:text-4xl font-black tracking-tight">{categories.length} Total</h4>
              <p className="text-xs font-bold text-white/70">Active Categories</p>
            </div>
          </div>
        </div>

        {/* Revenue Distribution Card */}
        <div className="xl:col-span-3 bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-gray-100 flex flex-col relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 md:mb-8">
            <div className="flex flex-col gap-1">
              <h3 className="text-xs font-black text-gray-900 uppercase tracking-[0.4em]">Revenue Distribution</h3>
              <div className="w-16 h-1 bg-[#2b5c3f] rounded-full opacity-30" />
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-green-50 rounded-2xl border border-green-100/50 self-start sm:self-auto">
              <DollarSign className="w-4 h-4 text-[#2b5c3f]" />
              <span className="text-[10px] font-black text-[#2b5c3f] uppercase tracking-widest">Total: ₹{totalRevenue?.toLocaleString()}</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 max-h-[180px] custom-scrollbar">
            {revenueData.length > 0 ? (
              <div className="space-y-4">
                {revenueData.map((data, idx) => {
                  const percentage = totalRevenue > 0 ? (data.revenue / totalRevenue) * 100 : 0;
                  return (
                    <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-gray-50/50 hover:bg-white hover:shadow-xl hover:shadow-green-900/5 rounded-2xl border border-transparent hover:border-gray-100 transition-all duration-300 group gap-4">
                      <div className="flex items-center gap-4">
                        <div className={`w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center font-black text-xs flex-shrink-0 ${idx === 0 ? 'bg-green-100 text-[#2b5c3f]' : idx === 1 ? 'bg-orange-100 text-[#f59e0b]' : 'bg-gray-100 text-gray-500'}`}>
                          {idx + 1}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5 truncate">{data.category}</span>
                          <div className="flex items-center gap-2">
                            <div className="w-20 md:w-24 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className={`h-full transition-all duration-1000 ease-out ${idx === 0 ? 'bg-[#2b5c3f]' : idx === 1 ? 'bg-[#f59e0b]' : 'bg-gray-400'}`}
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <span className="text-[10px] font-black text-gray-400">{percentage.toFixed(1)}%</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center">
                        <span className="text-[9px] md:text-[10px] font-black text-gray-400 uppercase tracking-widest sm:mb-1">Revenue</span>
                        <span className="text-base md:text-lg font-black text-gray-900 tracking-tight ml-2 sm:ml-0">
                          ₹{data.revenue?.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center py-12 border-4 border-dashed border-gray-50 rounded-[2rem]">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-gray-200" />
                  </div>
                  <p className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em]">Awaiting analytic data...</p>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Header Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white/40 p-4 md:p-5 rounded-3xl md:rounded-[2rem] backdrop-blur-xl border border-white shadow-xl shadow-gray-200/40">
        <div className="relative flex-1 max-w-2xl group">
          <input
            type="text"
            placeholder="Search categories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 md:py-4 bg-white border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#f59e0b]/20 focus:border-[#f59e0b] shadow-sm font-bold text-sm transition-all"
          />
          <Search className="absolute left-4 top-3 md:top-4.5 h-4 w-4 text-gray-400 group-focus-within:text-[#f59e0b] transition-colors" />
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-[#2b5c3f] text-white px-6 md:px-8 py-3.5 md:py-4 rounded-2xl font-black text-[10px] md:text-[11px] uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-[#1f422e] hover:scale-105 active:scale-95 transition-all shadow-xl shadow-green-900/20"
        >
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>


      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {loading ? (
          Array(4).fill(0).map((_, i) => (
            <div key={i} className="bg-white p-6 rounded-3xl animate-pulse border border-gray-100 flex flex-col items-center gap-4">
              <div className="w-20 h-20 bg-gray-100 rounded-2xl" />
              <div className="h-4 w-24 bg-gray-100 rounded" />
            </div>
          ))
        ) : filteredCategories.map((cat) => (
          <div key={cat.id || cat._id} className={`bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl hover:border-[#f59e0b]/20 transition-all group flex flex-col relative overflow-hidden ${!cat.active && cat.active !== undefined ? 'opacity-70 grayscale-[0.3]' : ''}`}>
            <div className="absolute top-4 right-4 z-50 flex gap-2">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleToggleStatus(cat);
                }}
                className={`p-2.5 shadow-xl rounded-xl hover:scale-110 active:scale-95 transition-all flex items-center justify-center border-2 border-white ${cat.active !== false ? 'bg-green-500 text-white' : 'bg-gray-400 text-white'
                  }`}
                title={cat.active !== false ? "Set Inactive" : "Set Active"}
              >
                {cat.active !== false ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
              </button>
            </div>

            <div className="w-full aspect-square rounded-2xl overflow-hidden mb-6 border border-gray-50 shadow-inner group-hover:scale-105 transition-transform duration-500">
              <img
                src={cat.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400'}
                alt={cat.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400';
                }}
              />
            </div>

            <div className="space-y-2">
              <h3 className="font-black text-gray-900 group-hover:text-[#2b5c3f] transition-colors">{cat.name}</h3>
              <p className="text-xs text-gray-400 font-medium line-clamp-2 leading-relaxed">
                {cat.description || 'No description available for this category.'}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between pt-6 border-t border-gray-50">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Category ID</span>
                <span className="text-[10px] font-mono font-bold text-gray-600 bg-gray-50 px-2 py-1 rounded-md border border-gray-100">{cat.id || cat._id}</span>
              </div>
              <button className="text-[10px] font-black text-[#2b5c3f] uppercase tracking-widest bg-green-50 px-4 py-2 rounded-full hover:bg-green-100 transition-colors">
                Details
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-scale-in">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight">New Category</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-xl transition-all"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Category Name</label>
                  <input
                    name="name"
                    value={newCategory.name}
                    onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                    required
                    placeholder="e.g. Beverages"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#f59e0b] font-medium"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Description</label>
                  <textarea
                    name="description"
                    value={newCategory.description}
                    onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                    placeholder="Brief description of the category..."
                    rows={3}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#f59e0b] font-medium resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Image URL</label>
                  <div className="relative">
                    <input
                      name="image"
                      value={newCategory.image}
                      onChange={(e) => setNewCategory({ ...newCategory, image: e.target.value })}
                      required
                      placeholder="https://images.unsplash..."
                      className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#f59e0b] font-medium"
                    />
                    <ImageIcon className="absolute left-4 top-3.5 h-4 w-4 text-gray-400" />
                  </div>
                </div>
              </div>

              <div className="bg-orange-50/50 p-4 rounded-2xl border border-orange-100 flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-orange-500" />
                <p className="text-[10px] font-bold text-gray-500 leading-tight">
                  ID will be automatically generated as <span className="text-[#f59e0b]">{newCategory.name.toLowerCase().replace(/\s+/g, '-')}</span> based on the name.
                </p>
              </div>

              <div className="flex gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-6 py-4 border border-gray-200 text-gray-600 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-4 bg-[#2b5c3f] text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-[#1f422e] transition-all shadow-lg shadow-green-100"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
