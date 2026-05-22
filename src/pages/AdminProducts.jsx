import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit2, 
  Trash2, 
  RefreshCcw, 
  X, 
  AlertTriangle, 
  CheckCircle2, 
  Package, 
  Archive,
  ChevronDown
} from 'lucide-react';
import { products as initialMockProducts } from '../data/products';
import api from '../services/api';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // all, low-stock, out-of-stock, inactive
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = await api.getAdminProducts();
      // Map API response to match UI fields
      const formattedData = data.map(p => ({
        ...p,
        image: p.imageUrl || p.image,
        status: p.active ? 'Active' : 'Inactive',
        // default missing fields that UI might expect
        brand: p.brand || 'General',
        unit: p.unit || 'Unit'
      }));
      setProducts(formattedData);
    } catch (error) {
      console.error("Failed to load admin products:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleToggleStatus = async (id, currentStatus) => {
    const newStatusBoolean = currentStatus !== 'Active'; // If not active, we want to activate (true), else deactivate (false)
    try {
      await api.updateProductStatus(id, newStatusBoolean);
      const updated = products.map(p => {
        if (p.id === id) {
          return { ...p, status: newStatusBoolean ? 'Active' : 'Inactive' };
        }
        return p;
      });
      setProducts(updated);
    } catch (error) {
      console.error("Failed to update product status:", error);
      alert("Failed to update product status. See console for details.");
    }
  };

  const handleDelete = (id, currentStatus) => {
    if (window.confirm('Are you sure you want to deactivate this product?')) {
      handleToggleStatus(id, currentStatus);
    }
  };

  const handleRestore = (id, currentStatus) => {
    handleToggleStatus(id, currentStatus);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
      const payload = {
        name: data.name,
        description: data.description || "No description provided",
        price: Number(data.price),
        stock: Number(data.stock),
        imageUrl: data.image || "https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=400",
        categoryId: Number(data.categoryId)
      };

      if (editingProduct) {
        const updatedProduct = await api.updateProduct(editingProduct.id, payload);
        
        const frontendProduct = {
          ...updatedProduct,
          image: updatedProduct.imageUrl || payload.imageUrl,
          status: updatedProduct.active ? 'Active' : 'Inactive',
          brand: data.brand,
          unit: data.unit
        };

        const updated = products.map(p => p.id === editingProduct.id ? frontendProduct : p);
        setProducts(updated);
      } else {
        const newProduct = await api.addProduct(payload);
        
        const frontendProduct = {
          ...newProduct,
          image: newProduct.imageUrl || payload.imageUrl,
          status: newProduct.active ? 'Active' : 'Inactive',
          brand: data.brand,
          unit: data.unit,
        };
        const updated = [frontendProduct, ...products];
        setProducts(updated);
      }
      setIsModalOpen(false);
      setEditingProduct(null);
    } catch (error) {
      console.error("Error saving product:", error);
      alert("Failed to save product. Check console for details.");
    }
  };

  const filteredProducts = (products || []).filter(p => {
    const matchesSearch = (p?.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) || 
                         (p?.brand?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    
    if (activeTab === 'low-stock') return matchesSearch && (p?.stock || 0) > 0 && (p?.stock || 0) < 10 && p.status === 'Active';
    if (activeTab === 'out-of-stock') return matchesSearch && (p?.stock || 0) === 0 && p.status === 'Active';
    if (activeTab === 'inactive') return matchesSearch && p.status === 'Inactive';
    return matchesSearch; // In 'all' tab, show both Active and Inactive products
  });

  const getStockBadge = (stock) => {
    if (stock === 0) return <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded text-[8px] font-black uppercase">Out of Stock</span>;
    if (stock < 10) return <span className="bg-orange-100 text-orange-700 px-2 py-0.5 rounded text-[8px] font-black uppercase">Low Stock</span>;
    return <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-[8px] font-black uppercase">In Stock</span>;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Tab Navigation */}
      <div className="flex items-center gap-2 bg-white/50 p-1.5 rounded-2xl border border-gray-100 w-fit">
        {[
          { id: 'all', label: 'All Products', icon: CheckCircle2 },
          { id: 'low-stock', label: 'Low Stock', icon: AlertTriangle },
          { id: 'out-of-stock', label: 'Out of Stock', icon: Package },
          { id: 'inactive', label: 'Archives', icon: Archive }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
              activeTab === tab.id ? 'bg-[#2b5c3f] text-white shadow-lg shadow-green-100' : 'text-gray-400 hover:text-gray-600 hover:bg-white'
            }`}
          >
            <tab.icon className="w-3.5 h-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <input 
            type="text" 
            placeholder="Search products..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#f59e0b] shadow-sm font-medium"
          />
          <Search className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
        </div>
        <button 
          onClick={() => { setEditingProduct(null); setIsModalOpen(true); }}
          className="bg-[#2b5c3f] text-white px-6 py-3 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center gap-2 hover:bg-[#1f422e] transition-all shadow-lg"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {/* Product Table */}
      <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                <th className="px-8 py-6">Product Information</th>
                <th className="px-8 py-6">Category</th>
                <th className="px-8 py-6">Stock Status</th>
                <th className="px-8 py-6">Price</th>
                <th className="px-8 py-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan="5" className="p-20 text-center animate-pulse font-black text-gray-300 tracking-widest">Initializing Inventory...</td></tr>
              ) : filteredProducts.map((p) => (
                <tr key={p.id} className={`hover:bg-gray-50/50 transition-colors group ${p.status === 'Inactive' ? 'opacity-60 bg-gray-50/30' : ''}`}>
                  <td className="px-8 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl overflow-hidden border border-gray-100 shadow-sm">
                        <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 leading-tight">{p.name}</p>
                        <p className="text-[10px] font-black text-[#f59e0b] uppercase tracking-widest mt-0.5">{p.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-4">
                    <span className="text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full uppercase tracking-tighter">{p.categoryId}</span>
                  </td>
                  <td className="px-8 py-4">
                    <div className="space-y-1.5 flex flex-col">
                      <span className="text-sm font-black text-gray-900">{p.stock} <span className="text-[10px] text-gray-400 font-bold uppercase">Units</span></span>
                      {getStockBadge(p.stock)}
                    </div>
                  </td>
                  <td className="px-8 py-4">
                    <p className="font-black text-[#2b5c3f] text-lg">₹{p.price}</p>
                    {p.status === 'Inactive' && (
                      <span className="text-[10px] font-black text-red-500 uppercase tracking-widest bg-red-50 px-2 py-0.5 rounded mt-1 inline-block">Deactivated</span>
                    )}
                  </td>
                  <td className="px-8 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {p.status === 'Active' ? (
                        <>
                          <button onClick={() => { setEditingProduct(p); setIsModalOpen(true); }} className="p-2.5 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-all"><Edit2 className="w-4 h-4" /></button>
                          <button onClick={() => handleDelete(p.id, p.status)} title="Deactivate" className="p-2.5 bg-red-50 text-red-500 rounded-xl hover:bg-red-100 transition-all"><Trash2 className="w-4 h-4" /></button>
                        </>
                      ) : (
                        <button onClick={() => handleRestore(p.id, p.status)} title="Activate" className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 rounded-xl hover:bg-green-100 transition-all font-black text-[10px] uppercase tracking-widest">
                          <RefreshCcw className="w-3.5 h-3.5" /> Activate
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in overflow-y-auto">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden relative animate-scale-in my-8">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
               <div>
                  <h3 className="text-xl font-black text-gray-900 tracking-tight uppercase">{editingProduct ? 'Update SKU' : 'New Listing'}</h3>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Inventory Management System</p>
               </div>
               <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white rounded-xl transition-all shadow-sm border border-gray-100"><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
               <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 space-y-1.5">
                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-2">Full Product Name</label>
                     <input name="name" defaultValue={editingProduct?.name} required className="w-full px-4 py-2.5 bg-gray-50 border border-transparent focus:border-[#f59e0b] focus:bg-white rounded-xl outline-none transition-all font-bold text-gray-900 text-sm" />
                  </div>
                  <div className="space-y-1.5">
                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-2">Brand</label>
                     <input name="brand" defaultValue={editingProduct?.brand} required className="w-full px-4 py-2.5 bg-gray-50 border border-transparent focus:border-[#f59e0b] focus:bg-white rounded-xl outline-none transition-all font-bold text-gray-900 text-sm" />
                  </div>
                  <div className="col-span-2 space-y-1.5">
                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-2">Description</label>
                     <textarea name="description" defaultValue={editingProduct?.description} required rows="2" className="w-full px-4 py-2.5 bg-gray-50 border border-transparent focus:border-[#f59e0b] focus:bg-white rounded-xl outline-none transition-all font-bold text-gray-900 text-sm resize-none"></textarea>
                  </div>
                  <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-2">Category ID</label>
                      <input name="categoryId" type="number" defaultValue={editingProduct?.categoryId} required className="w-full px-4 py-2.5 bg-gray-50 border border-transparent focus:border-[#f59e0b] focus:bg-white rounded-xl outline-none transition-all font-bold text-gray-900 text-sm" />
                  </div>
                  <div className="space-y-1.5">
                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-2">Unit Type</label>
                     <input name="unit" defaultValue={editingProduct?.unit} placeholder="1 kg, 500 ml" required className="w-full px-4 py-2.5 bg-gray-50 border border-transparent focus:border-[#f59e0b] focus:bg-white rounded-xl outline-none transition-all font-bold text-gray-900 text-sm" />
                  </div>
                  <div className="space-y-1.5">
                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-2">Selling Price (₹)</label>
                     <input name="price" type="number" step="0.01" defaultValue={editingProduct?.price} required className="w-full px-4 py-2.5 bg-gray-50 border border-transparent focus:border-[#f59e0b] focus:bg-white rounded-xl outline-none transition-all font-black text-[#2b5c3f] text-sm" />
                  </div>
                  <div className="space-y-1.5">
                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-2">Initial Stock Level</label>
                     <input name="stock" type="number" defaultValue={editingProduct?.stock || 0} required className="w-full px-4 py-2.5 bg-gray-50 border border-transparent focus:border-[#f59e0b] focus:bg-white rounded-xl outline-none transition-all font-black text-gray-900 text-sm" />
                  </div>
                  <div className="col-span-2 space-y-1.5">
                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-2">Product Image Path</label>
                     <input name="image" defaultValue={editingProduct?.image || editingProduct?.imageUrl} placeholder="https://..." className="w-full px-4 py-2.5 bg-gray-50 border border-transparent focus:border-[#f59e0b] focus:bg-white rounded-xl outline-none transition-all font-medium text-xs text-gray-500" />
                  </div>
               </div>

               <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-6 py-3 border border-gray-200 text-gray-600 rounded-xl font-black text-[11px] uppercase tracking-widest hover:bg-gray-50 transition-all">Discard</button>
                  <button type="submit" className="flex-1 px-6 py-3 bg-[#2b5c3f] text-white rounded-xl font-black text-[11px] uppercase tracking-widest shadow-lg shadow-green-100 hover:bg-[#1f422e] transition-all">
                    {editingProduct ? 'Finalize SKU' : 'Add to Inventory'}
                  </button>
               </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
