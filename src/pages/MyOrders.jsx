import React, { useState, useEffect } from 'react';
import { Package, Truck, CheckCircle2, ChevronRight, MapPin, Calendar, CreditCard, ArrowLeft, Search, Clock, ShieldCheck, RefreshCcw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function MyOrders() {
  const { user, isLoading: authLoading } = useAuth();
  const [userOrders, setUserOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [selectedOrderItems, setSelectedOrderItems] = useState([]);

  useEffect(() => {
    if (user) {
      fetchUserOrders();
    }
  }, [user]);

  const fetchUserOrders = async () => {
    setLoading(true);
    try {
      const data = await api.getUserOrdersApi();
      setUserOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch user orders", error);
    } finally {
      setLoading(false);
    }
  };

  const handleOrderClick = async (order) => {
    setSelectedOrder(order);
    setItemsLoading(true);
    setSelectedOrderItems([]);
    try {
      const response = await api.getUserOrderItemsApi(order.id);
      // Handle both plain array and wrapped objects
      const items = Array.isArray(response) ? response : (response.content || response.items || []);
      setSelectedOrderItems(items);
    } catch (error) {
      console.error("Failed to fetch order items", error);
      setSelectedOrderItems([]);
    } finally {
      setItemsLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <RefreshCcw className="w-10 h-10 text-[#2b5c3f] animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShieldCheck className="w-10 h-10 text-gray-400" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Please Log In</h2>
        <p className="text-gray-500 mt-2 mb-8">You need to be logged in to view your orders.</p>
        <Link to="/" className="bg-[#2b5c3f] text-white px-8 py-3 rounded-xl font-bold hover:bg-[#1a3a28] transition-all">
          Go Back Home
        </Link>
      </div>
    );
  }

  // Tracking Progress Steps
  const steps = [
    { label: 'Order Placed', icon: Clock, statuses: ['CREATED', 'PLACED'] },
    { label: 'Processing', icon: Package, statuses: ['CONFIRMED', 'PROCESSING'] },
    { label: 'Shipped', icon: Truck, statuses: ['SHIPPED', 'OUT_FOR_DELIVERY'] },
    { label: 'Delivered', icon: CheckCircle2, statuses: ['DELIVERED'] }
  ];

  const getStepProgress = (status) => {
    if (['CREATED', 'PLACED'].includes(status)) return 1;
    if (['CONFIRMED', 'PROCESSING'].includes(status)) return 2;
    if (['SHIPPED', 'OUT_FOR_DELIVERY'].includes(status)) return 3;
    if (['DELIVERED'].includes(status)) return 4;
    return 1;
  };

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20">
      {/* Search/Header Header */}
      <div className="bg-white border-b border-gray-100 sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
               <h1 className="text-3xl font-black text-gray-900 tracking-tight">My Orders</h1>
               <p className="text-sm text-gray-500 font-medium">Manage and track your recent Mandesh purchases.</p>
            </div>
            <div className="relative group max-w-md w-full">
               <input 
                 type="text" 
                 placeholder="Search by Order ID..." 
                 className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2b5c3f] focus:bg-white transition-all text-sm font-medium"
               />
               <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-400 group-focus-within:text-[#2b5c3f]" />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
        {!selectedOrder ? (
          /* Orders List View */
          <div className="space-y-4 md:space-y-6">
            {loading ? (
              <div className="flex justify-center py-20">
                <RefreshCcw className="w-10 h-10 text-[#2b5c3f] animate-spin" />
              </div>
            ) : userOrders.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 md:p-12 text-center border border-gray-100 shadow-sm mx-2">
                 <Package className="w-12 h-12 md:w-16 md:h-16 text-gray-200 mx-auto mb-4" />
                 <h3 className="text-lg md:text-xl font-bold text-gray-900">No orders yet</h3>
                 <p className="text-gray-500 mt-1 mb-8 text-sm md:text-base">When you buy items, they will appear here.</p>
                 <Link to="/" className="text-[#2b5c3f] font-bold underline">Start shopping now</Link>
              </div>
            ) : (
              userOrders.map((order) => (
                <div 
                  key={order.id}
                  onClick={() => handleOrderClick(order)}
                  className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-[#2b5c3f]/20 transition-all cursor-pointer group overflow-hidden mx-2 md:mx-0"
                >
                  <div className="p-6 md:p-8">
                     <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 md:w-12 md:h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-[#2b5c3f] group-hover:bg-[#2b5c3f] group-hover:text-white transition-colors">
                              <Package className="w-5 h-5 md:w-6 md:h-6" />
                           </div>
                           <div>
                              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Order ID: #{order.id}</p>
                              <p className="text-sm font-black text-gray-900">{order.status?.replace(/_/g, ' ')}</p>
                           </div>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-6">
                           <div className="text-left sm:text-right">
                              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Amount</p>
                              <p className="text-base md:text-lg font-black text-[#2b5c3f]">₹{order.totalAmount}</p>
                           </div>
                           <div className="flex items-center gap-3">
                             <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                                order.status === 'DELIVERED' ? 'bg-green-100 text-green-700' : 'bg-orange-50 text-orange-600'
                             }`}>
                                {order.status?.replace(/_/g, ' ')}
                             </div>
                             <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-[#2b5c3f] transition-colors" />
                           </div>
                        </div>
                     </div>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          /* Order Detail / Tracking View */
          <div className="animate-fade-in space-y-6 md:space-y-8">
            <button 
              onClick={() => setSelectedOrder(null)}
              className="flex items-center gap-2 text-[#2b5c3f] font-bold hover:underline group text-sm"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to My Orders
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
               {/* Left: Tracker & Details (2 columns) */}
               <div className="lg:col-span-2 space-y-6 md:space-y-8">
                  {/* AMAZON STYLE TRACKER */}
                  <div className="bg-white rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-12 shadow-sm border border-gray-100 relative overflow-hidden">
                     <div className="absolute top-0 right-0 w-48 h-48 md:w-64 md:h-64 bg-[#2b5c3f]/5 rounded-full blur-3xl -mr-24 -mt-24 md:-mr-32 md:-mt-32"></div>
                     
                     <div className="relative z-10 mb-8 md:mb-12 flex flex-col sm:flex-row justify-between items-start gap-4">
                        <div>
                           <h2 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight">Track Your Order</h2>
                           <p className="text-[#2b5c3f] font-bold text-xs md:text-sm">Status: {selectedOrder.status?.replace(/_/g, ' ')}</p>
                        </div>
                        <div className="sm:text-right">
                           <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Order Identifier</p>
                           <p className="text-base md:text-lg font-black text-gray-900">#{selectedOrder.id}</p>
                        </div>
                     </div>

                     <div className="relative pt-2 pb-6 md:pb-12 overflow-x-auto no-scrollbar">
                        <div className="min-w-[400px] relative">
                           {/* Tracker Line Background */}
                           <div className="absolute top-[2.25rem] md:top-[3.25rem] left-[10%] right-[10%] h-1 md:h-1.5 bg-gray-100 rounded-full"></div>
                           
                           {/* Tracker Line Progress */}
                           <div 
                             className="absolute top-[2.25rem] md:top-[3.25rem] left-[10%] h-1 md:h-1.5 bg-gradient-to-r from-green-600 to-[#2b5c3f] rounded-full transition-all duration-1000"
                             style={{ width: `${((getStepProgress(selectedOrder.status) - 1) / (steps.length - 1)) * 80}%` }}
                           ></div>

                           <div className="relative flex justify-between px-2">
                              {steps.map((step, idx) => {
                                 const stepNum = idx + 1;
                                 const currentStep = getStepProgress(selectedOrder.status);
                                 const isCompleted = stepNum < currentStep;
                                 const isActive = stepNum === currentStep;

                                 return (
                                    <div key={idx} className="flex flex-col items-center">
                                       <div className={`w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl flex items-center justify-center transition-all duration-500 shadow-md ${
                                          isCompleted ? 'bg-green-600 text-white' : 
                                          isActive ? 'bg-[#2b5c3f] text-white scale-110' : 
                                          'bg-white border-2 border-gray-100 text-gray-300'
                                       }`}>
                                          <step.icon className="w-5 h-5 md:w-6 md:h-6" />
                                       </div>
                                       <div className="mt-3 text-center">
                                          <p className={`text-[8px] md:text-[10px] font-black uppercase tracking-wider ${
                                             isActive || isCompleted ? 'text-gray-900' : 'text-gray-300'
                                          }`}>{step.label}</p>
                                       </div>
                                    </div>
                                 );
                              })}
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* Order Items */}
                  <div className="bg-white rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-10 shadow-sm border border-gray-100">
                     <h3 className="text-base md:text-lg font-black text-gray-900 mb-6 flex items-center gap-2 uppercase tracking-wide">
                        <Package className="w-4 h-4 md:w-5 md:h-5 text-[#2b5c3f]" /> Items in this Order
                     </h3>
                     <div className="divide-y divide-gray-50">
                        {itemsLoading ? (
                          <div className="flex items-center gap-3 py-10 justify-center">
                             <RefreshCcw className="w-6 h-6 text-[#2b5c3f] animate-spin" />
                             <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Fetching items...</p>
                          </div>
                        ) : selectedOrderItems.length === 0 ? (
                           <div className="py-10 text-center">
                              <p className="text-xs font-bold text-gray-300 italic">No item details available for this order.</p>
                           </div>
                        ) : (
                          selectedOrderItems.map((item, idx) => (
                             <div key={idx} className="py-4 md:py-6 flex items-center gap-4 md:gap-6 group hover:bg-gray-50/50 rounded-2xl md:px-4 transition-all">
                                <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl md:rounded-2xl overflow-hidden border border-gray-100 bg-gray-50 flex-shrink-0 group-hover:scale-105 transition-transform flex items-center justify-center">
                                   <Package className="w-8 h-8 text-gray-200" />
                                </div>
                                <div className="flex-1">
                                   <h4 className="font-bold text-gray-900 text-sm md:text-base">{item.name}</h4>
                                   <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Quantity: {item.quantity}</p>
                                </div>
                                <div className="text-right">
                                   <p className="font-black text-gray-900 text-sm md:text-base">₹{item.totalPrice || (item.price * item.quantity)}</p>
                                   <p className="text-[8px] md:text-[10px] text-gray-400 font-bold tracking-tighter mt-1">₹{item.price} ea</p>
                                </div>
                             </div>
                          ))
                        )}
                     </div>
                  </div>
               </div>

               {/* Right: Summary Column (1 column) */}
               <div className="space-y-6 md:space-y-8">
                  <div className="bg-[#2b5c3f] rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-8 text-white shadow-xl shadow-green-100 lg:sticky lg:top-40">
                     <h3 className="text-base md:text-lg font-black uppercase tracking-wider mb-6 md:mb-8 border-b border-white/10 pb-4">Bill Details</h3>
                     <div className="space-y-4 mb-8 md:mb-10">
                        <div className="flex justify-between text-xs md:text-sm font-bold text-white/70">
                           <span>Order Subtotal</span>
                           <span>₹{selectedOrder.totalAmount}</span>
                        </div>
                        <div className="flex justify-between text-xs md:text-sm font-bold text-green-400">
                           <span>Delivery Fee</span>
                           <span className="uppercase tracking-widest text-[10px]">FREE</span>
                        </div>
                     </div>
                     <div className="flex justify-between items-center bg-white/10 p-4 md:p-5 rounded-3xl border border-white/20 mb-6 md:mb-8">
                        <span className="text-[10px] font-black uppercase tracking-widest text-white/60">Total Bill</span>
                        <span className="text-2xl md:text-3xl font-black">₹{selectedOrder.totalAmount}</span>
                     </div>
                     <button className="w-full bg-[#f59e0b] hover:bg-yellow-500 py-3 md:py-4 rounded-2xl font-black text-xs md:text-sm uppercase tracking-widest shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2">
                        Need Help? <CreditCard className="w-4 h-4" />
                     </button>
                  </div>

                  <div className="bg-white rounded-[1.5rem] md:rounded-[2rem] p-6 shadow-sm border border-gray-100">
                     <div className="flex items-center gap-3 mb-4">
                        <MapPin className="w-4 h-4 text-gray-400" />
                        <span className="text-[10px] font-black uppercase text-gray-400 tracking-wider">Delivery Address</span>
                     </div>
                     <p className="text-xs md:text-sm font-bold text-gray-800 leading-relaxed">
                        {selectedOrder.address?.name}<br />
                        {selectedOrder.address?.fullAddress}<br />
                        {selectedOrder.address?.city}, {selectedOrder.address?.state} {selectedOrder.address?.pincode}
                     </p>
                  </div>
               </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
