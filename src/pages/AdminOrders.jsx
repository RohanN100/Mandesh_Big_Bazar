import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  User, 
  Calendar, 
  ChevronDown, 
  MapPin, 
  Phone,
  Package,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  CreditCard,
  Search,
  Filter,
  MoreVertical,
  Printer,
  ChevronRight,
  RefreshCcw,
  Wallet,
  Camera,
  MessageCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const StatusBadge = ({ status }) => {
  const styles = {
    'CREATED': 'bg-gray-50 text-gray-600 border-gray-100',
    'CONFIRMED': 'bg-blue-50 text-blue-600 border-blue-100',
    'PLACED': 'bg-yellow-50 text-yellow-600 border-yellow-100',
    'PROCESSING': 'bg-blue-50 text-blue-600 border-blue-100',
    'SHIPPED': 'bg-indigo-50 text-indigo-600 border-indigo-100',
    'OUT_FOR_DELIVERY': 'bg-orange-50 text-orange-600 border-orange-100',
    'DELIVERED': 'bg-green-50 text-green-600 border-green-100',
    'CANCELLED': 'bg-red-50 text-red-600 border-red-100',
    'RETURNED': 'bg-purple-50 text-purple-600 border-purple-100',
    'PHOTO_PENDING': 'bg-orange-50 text-orange-600 border-orange-100',
  };
  return (
    <span className={`px-2.5 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest border shadow-sm ${styles[status] || 'bg-gray-50 text-gray-500 border-gray-100'}`}>
      {status?.replace(/_/g, ' ')}
    </span>
  );
};

const SecureImage = ({ src, alt, className, onClick }) => {
  const [imageSrc, setImageSrc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchImage = async () => {
      if (!src) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // 1. Get and clean the token
        let token = localStorage.getItem("token");
        if (token && token.startsWith('"') && token.endsWith('"')) {
          token = token.slice(1, -1);
        }

        // 2. Build the URL
        let fullUrl = src.startsWith('http') ? src : `http://localhost:8080${src.startsWith('/') ? '' : '/'}${src}`;
        
        // 3. Encode spaces for the fetch request
        const urlParts = fullUrl.split('/');
        const fileName = urlParts.pop();
        const encodedFileName = fileName.includes('%') ? fileName : encodeURIComponent(fileName);
        fullUrl = [...urlParts, encodedFileName].join('/');

        // 4. Fetch the image with the Authorization header
        const response = await fetch(fullUrl, {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });

        if (!response.ok) {
          if (response.status === 401) throw new Error("Unauthorized: Backend is blocking this image.");
          if (response.status === 500) throw new Error("Server Error 500: Backend crashed while reading the file.");
          throw new Error(`Error ${response.status}: ${response.statusText}`);
        }

        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        setImageSrc(objectUrl);
      } catch (err) {
        console.error("Secure image fetch failed:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchImage();
    
    return () => {
      if (imageSrc) URL.revokeObjectURL(imageSrc);
    };
  }, [src]);

  if (loading) return (
    <div className="p-10 flex items-center justify-center bg-gray-50 rounded-2xl">
      <RefreshCcw className="w-6 h-6 animate-spin text-gray-300" />
    </div>
  );

  if (error) return (
    <div className="p-10 flex flex-col items-center gap-2 text-red-300 text-center bg-gray-50 rounded-2xl border border-dashed border-red-100">
       <XCircle className="w-8 h-8" />
       <p className="text-[10px] font-black uppercase">{error}</p>
       <p className="text-[8px] font-bold text-gray-400 mt-2">Check Backend SecurityConfig for /uploads/**</p>
    </div>
  );

  return <img src={imageSrc} alt={alt} className={className} onClick={onClick} />;
};

export default function AdminOrders() {
  const { updateOrderStatus } = useAuth();
  const [fetchedOrders, setFetchedOrders] = useState([]);
  const [photoOrders, setPhotoOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [activeOrderId, setActiveOrderId] = useState(null);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [orderItemsMap, setOrderItemsMap] = useState({});
  const [itemsLoadingMap, setItemsLoadingMap] = useState({});
  const [isPhotoOrdersTab, setIsPhotoOrdersTab] = useState(false);
  const [selectedPhotoForModal, setSelectedPhotoForModal] = useState(null);

  useEffect(() => {
    if (isPhotoOrdersTab) {
      fetchPhotoOrders();
    } else {
      fetchOrders();
    }
    const closeMenu = () => setActiveOrderId(null);
    window.addEventListener('click', closeMenu);
    return () => window.removeEventListener('click', closeMenu);
  }, [isPhotoOrdersTab]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await api.getAdminOrdersApi();
      setFetchedOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch admin orders", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPhotoOrders = async () => {
    setLoading(true);
    try {
      const data = await api.getPhotoOrdersApi();
      setPhotoOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch photo orders", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrderItems = async (orderId) => {
    if (orderItemsMap[orderId] || isPhotoOrdersTab) return; 
    
    setItemsLoadingMap(prev => ({ ...prev, [orderId]: true }));
    try {
      const items = await api.getOrderItemsApi(orderId);
      setOrderItemsMap(prev => ({ ...prev, [orderId]: items }));
    } catch (error) {
      console.error(`Failed to fetch items for order ${orderId}`, error);
    } finally {
      setItemsLoadingMap(prev => ({ ...prev, [orderId]: false }));
    }
  };

  const handleExpandClick = (orderId) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
    } else {
      setExpandedOrderId(orderId);
      fetchOrderItems(orderId);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setActiveOrderId(null);
      if (isPhotoOrdersTab) {
        setPhotoOrders(prev => prev.map(order => 
          order.id === orderId ? { ...order, status: newStatus } : order
        ));
      } else {
        setFetchedOrders(prev => prev.map(order => 
          order.id === orderId ? { ...order, status: newStatus } : order
        ));
      }
      await api.updateOrderStatusApi(orderId, newStatus);
      updateOrderStatus(orderId, newStatus);
    } catch (error) {
      console.error("Failed to update status", error);
      alert("Failed to update order status. Please try again.");
      isPhotoOrdersTab ? fetchPhotoOrders() : fetchOrders();
    }
  };

  const ordersToDisplay = isPhotoOrdersTab ? photoOrders : fetchedOrders;

  const filteredOrders = (ordersToDisplay || []).filter(o => {
    const customerName = o.address?.name || o.user?.name || 'Unknown';
    const matchesSearch = String(o.id).includes(searchTerm) || 
                         customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'All' || o.status === filterStatus;
    return matchesSearch && matchesStatus;
  }).sort((a, b) => b.id - a.id);

  return (
    <div className="space-y-6 animate-fade-in px-2 md:px-0">
      {/* Compact Search & Filter */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-2">
           <button 
             onClick={() => {setIsPhotoOrdersTab(false); setFilterStatus('All');}}
             className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${!isPhotoOrdersTab ? 'bg-[#2b5c3f] text-white shadow-lg' : 'bg-gray-100 text-gray-400'}`}
           >
             Regular Orders
           </button>
           <button 
             onClick={() => {setIsPhotoOrdersTab(true); setFilterStatus('All');}}
             className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${isPhotoOrdersTab ? 'bg-orange-500 text-white shadow-lg' : 'bg-gray-100 text-gray-400'}`}
           >
             Photo Orders
           </button>
        </div>

        <div className="relative flex-1 max-w-sm w-full">
           <input 
             type="text" 
             placeholder={`Search ${isPhotoOrdersTab ? 'Photo' : ''} Orders...`} 
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
             className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-[#2b5c3f] font-medium text-gray-900 transition-all text-sm"
           />
           <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto no-scrollbar">
           {['All', 'PHOTO_PENDING', 'CANCELLED', 'DELIVERED'].map((s) => {
             // Adapt status names for regular orders if needed
             const displayStatus = isPhotoOrdersTab ? s : (s === 'PHOTO_PENDING' ? 'PLACED' : s);
             return (
               <button
                 key={s}
                 onClick={() => setFilterStatus(displayStatus)}
                 className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                   filterStatus === displayStatus ? (isPhotoOrdersTab ? 'bg-orange-500' : 'bg-[#2b5c3f]') + ' text-white shadow-md' : 'bg-gray-50 text-gray-400 hover:text-gray-600'
                 }`}
               >
                 {displayStatus}
               </button>
             );
           })}
           <button onClick={isPhotoOrdersTab ? fetchPhotoOrders : fetchOrders} className="p-2 bg-gray-50 rounded-lg text-gray-400 hover:text-[#2b5c3f]">
             <RefreshCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
           </button>
        </div>
      </div>

      {/* Orders List */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-20"><RefreshCcw className="w-8 h-8 text-[#2b5c3f] animate-spin" /></div>
        ) : filteredOrders.length === 0 ? (
           <div className="p-20 text-center">
              <ShoppingBag className="w-10 h-10 text-gray-100 mx-auto mb-4" />
              <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">No orders found</p>
           </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {filteredOrders.map((order) => (
              <div key={order.id} className={`transition-all ${expandedOrderId === order.id ? 'bg-gray-50/50' : 'hover:bg-gray-50/30'}`}>
                {/* Main Row */}
                <div 
                  className="p-4 md:p-6 flex flex-wrap items-center gap-4 md:gap-8 cursor-pointer"
                  onClick={() => handleExpandClick(order.id)}
                >
                  <div className="w-24">
                     <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Order ID</p>
                     <p className="text-sm font-black text-gray-900">#{order.id}</p>
                  </div>

                  <div className="flex-1 min-w-[150px]">
                     <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Customer</p>
                     <p className="text-sm font-bold text-gray-800 truncate">{order.address?.name || order.user?.name || 'Guest'}</p>
                  </div>

                  {!isPhotoOrdersTab && (
                    <div className="hidden lg:block w-32">
                       <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Amount</p>
                       <p className="text-sm font-black text-[#2b5c3f]">₹{order.totalAmount || order.total}</p>
                    </div>
                  )}

                  {isPhotoOrdersTab && (
                    <div className="hidden lg:block w-32">
                       <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Type</p>
                       <div className="flex items-center gap-2 text-orange-500 font-black text-[10px]">
                          <Camera className="w-3 h-3" /> PHOTO LIST
                       </div>
                    </div>
                  )}

                  <div className="hidden sm:block w-32">
                     <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Status</p>
                     <div className="flex items-center gap-2">
                        <StatusBadge status={order.status} />
                     </div>
                  </div>

                  <div className="flex items-center gap-4 ml-auto">
                     <div className="relative">
                        <button 
                          onClick={(e) => { e.stopPropagation(); setActiveOrderId(activeOrderId === order.id ? null : order.id); }}
                          className="p-2 hover:bg-white rounded-xl border border-transparent hover:border-gray-200 transition-all text-gray-400 hover:text-gray-900"
                        >
                           <MoreVertical className="w-4 h-4" />
                        </button>
                        {activeOrderId === order.id && (
                          <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden animate-scale-in origin-top-right">
                             {['PHOTO_PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((s) => (
                                <button key={s} onClick={(e) => { e.stopPropagation(); handleStatusChange(order.id, s); }} className="w-full text-left px-5 py-2.5 text-[10px] font-bold text-gray-600 hover:bg-green-50 hover:text-[#2b5c3f] transition-all flex items-center gap-3">
                                   Set as {s.replace(/_/g, ' ')}
                                </button>
                             ))}
                          </div>
                        )}
                     </div>
                     <ChevronDown className={`w-4 h-4 text-gray-300 transition-transform ${expandedOrderId === order.id ? 'rotate-180' : ''}`} />
                  </div>
                </div>

                {/* Collapsible Details */}
                {expandedOrderId === order.id && (
                  <div className="px-6 pb-6 animate-fade-in border-t border-gray-100 pt-6">
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                       {/* Left: Items / Photo */}
                       <div className="xl:col-span-7 space-y-4">
                          <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">
                            {isPhotoOrdersTab ? 'Customer List Photo' : 'Order Items'}
                          </p>
                          
                          {isPhotoOrdersTab ? (
                             <div className="relative group rounded-3xl overflow-hidden border-4 border-white shadow-xl max-w-lg bg-gray-100 min-h-[200px] flex items-center justify-center">
                               {order.photoUrl ? (
                                 <SecureImage 
                                   src={order.photoUrl} 
                                   alt="Customer List" 
                                   className="w-full h-auto cursor-zoom-in hover:scale-105 transition-transform duration-500"
                                   onClick={() => setSelectedPhotoForModal(order.photoUrl)}
                                 />
                               ) : (
                                 <div className="flex flex-col items-center gap-2 text-gray-300">
                                    <Camera className="w-8 h-8" />
                                    <p className="text-[10px] font-black uppercase">Image Missing</p>
                                 </div>
                               )}
                               <div className="absolute bottom-4 left-4 right-4 bg-black/50 backdrop-blur-md p-4 rounded-2xl text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                  <p className="text-[10px] font-black uppercase tracking-widest mb-1">Uploaded On</p>
                                  <p className="text-xs font-bold">{new Date(order.createdAt).toLocaleString()}</p>
                               </div>
                            </div>
                          ) : (
                            itemsLoadingMap[order.id] ? (
                              <div className="flex items-center gap-3 py-4">
                                 <RefreshCcw className="w-4 h-4 text-[#2b5c3f] animate-spin" />
                                 <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Loading products...</span>
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                 {(orderItemsMap[order.id] || []).map((item, idx) => (
                                   <div key={idx} className="flex items-center p-3 bg-white rounded-xl border border-gray-100 shadow-sm">
                                      <div className="w-10 h-10 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center flex-shrink-0">
                                         <ShoppingBag className="w-5 h-5 text-gray-300" />
                                      </div>
                                      <div className="ml-3 flex-1 min-w-0">
                                         <p className="text-xs font-bold text-gray-900 truncate">{item.name}</p>
                                         <p className="text-[9px] font-black text-[#2b5c3f]">₹{item.price} x {item.quantity}</p>
                                      </div>
                                   </div>
                                 ))}
                                 {(!orderItemsMap[order.id] || orderItemsMap[order.id].length === 0) && (
                                   <p className="text-[10px] font-bold text-gray-300 italic">No items found for this order.</p>
                                 )}
                              </div>
                            )
                          )}
                       </div>

                       {/* Right: Address & Final Action */}
                       <div className="xl:col-span-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-6">
                          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm space-y-3">
                             <div className="flex items-start gap-3">
                                <MapPin className="w-4 h-4 text-[#2b5c3f] mt-0.5 flex-shrink-0" />
                                <div>
                                   <p className="text-[8px] font-black text-gray-400 uppercase mb-0.5">Shipping to</p>
                                    <p className="text-[10px] font-bold text-gray-700 leading-relaxed">
                                       {order.address?.flat && `${order.address.flat}, `}
                                       {order.address?.building && `${order.address.building}, `}
                                       {order.address?.area && `${order.address.area}`}
                                       {order.address?.fullAddress && `${order.address.fullAddress}`}
                                       {order.address?.city && `, ${order.address.city}`}
                                       {order.address?.state && `, ${order.address.state}`}
                                       {order.address?.pincode && ` - ${order.address.pincode}`}
                                    </p>
                                </div>
                             </div>
                             <div className="flex items-center gap-3">
                                <Phone className="w-4 h-4 text-[#2b5c3f] flex-shrink-0" />
                                <p className="text-[10px] font-bold text-gray-700">{order.address?.phone || order.user?.phone || 'No phone'}</p>
                             </div>
                             <div className="flex items-center gap-3">
                                <User className="w-4 h-4 text-[#2b5c3f] flex-shrink-0" />
                                <p className="text-[10px] font-bold text-gray-700">{order.user?.email}</p>
                             </div>
                          </div>

                          <div className="flex flex-col justify-end gap-2">
                             <div className="flex justify-between items-center px-2">
                                <p className="text-[9px] font-black text-gray-400 uppercase">Order Type</p>
                                <p className="text-[10px] font-bold text-gray-900">{isPhotoOrdersTab ? 'PHOTO LIST' : 'CART CHECKOUT'}</p>
                             </div>
                             <div className="flex justify-between items-center px-2 pt-2 border-t border-gray-50">
                                <p className="text-[11px] font-black text-gray-500 uppercase tracking-widest">{isPhotoOrdersTab ? 'ESTIMATED BILL' : 'Final Bill'}</p>
                                <p className="text-xl font-black text-gray-900">₹{order.totalAmount || order.total || '0.00'}</p>
                             </div>
                             
                             {isPhotoOrdersTab && (
                               <button 
                                 onClick={() => window.open(`https://wa.me/${order.address?.phone || order.user?.phone || ''}`, '_blank')}
                                 className="mt-4 w-full bg-[#25D366] text-white py-3 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-green-100 transition-all hover:bg-green-600 active:scale-95"
                               >
                                  <MessageCircle className="w-4 h-4" /> Contact via WhatsApp
                               </button>
                             )}
                          </div>
                       </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
       </div>

       {/* Full Screen Image Modal */}
       {selectedPhotoForModal && (
         <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 md:p-10 animate-fade-in" onClick={() => setSelectedPhotoForModal(null)}>
            <div className="relative max-w-4xl w-full h-full flex items-center justify-center">
               <button onClick={() => setSelectedPhotoForModal(null)} className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-all">
                  <XCircle className="w-10 h-10" />
               </button>
               <div className="w-full h-full bg-white/5 rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl flex items-center justify-center p-2" onClick={e => e.stopPropagation()}>
                  <SecureImage 
                    src={selectedPhotoForModal} 
                    alt="Full Resolution List" 
                    className="max-w-full max-h-full object-contain rounded-2xl"
                  />
               </div>
            </div>
         </div>
       )}
    </div>
  );
}
