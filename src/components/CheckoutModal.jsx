import React, { useState, useMemo } from 'react';
import { X, MapPin, Home, Briefcase, User, Phone, Building2, ChevronRight, CheckCircle2, CreditCard, Wallet, Landmark, Truck, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

import api from '../services/api';

export default function CheckoutModal() {
  const { isCheckoutModalOpen, setIsCheckoutModalOpen, addRewardPoints, addOrder, user } = useAuth();
  const { cartItems, clearCart } = useCart();
  const [step, setStep] = useState('address'); // 'address' | 'payment' | 'success'
  const [addressType, setAddressType] = useState('home');
  const [createdOrder, setCreatedOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('COD'); // 'COD' | 'ONLINE_CARD' | 'ONLINE_UPI'
  const [isProcessing, setIsProcessing] = useState(false);
  const [savedAddressId, setSavedAddressId] = useState(null);
  
  // Form State
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: '',
    pincode: '',
    city: 'Pune',
    state: 'Maharashtra',
    flat: '',
    building: '',
    area: ''
  });
  const [errors, setErrors] = useState({});

  // Calculate Summary
  const { itemTotal, deliveryFee, handlingFee, grandTotal } = useMemo(() => {
    let total = 0;
    cartItems.forEach(item => total += item.price * item.quantity);
    const hFee = total > 0 ? 5 : 0;
    const dFee = total >= 500 || total === 0 ? 0 : 25;
    return { itemTotal: total, deliveryFee: dFee, handlingFee: hFee, grandTotal: total + hFee + dFee };
  }, [cartItems]);

  if (!isCheckoutModalOpen) return null;

  const validate = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = true;
    if (!formData.flat) newErrors.flat = true;
    if (!formData.building) newErrors.building = true;
    if (!formData.area) newErrors.area = true;
    if (!formData.pincode || formData.pincode.length !== 6) newErrors.pincode = true;
    if (!formData.phone || formData.phone.length < 10) newErrors.phone = true;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleContinueToPayment = async () => {
    if (validate()) {
      setIsProcessing(true);
      try {
        const fullAddress = `${formData.flat}, ${formData.building}, ${formData.area}`;
        const addressResponse = await api.addAddressApi({
          name: formData.name,
          phone: formData.phone,
          pincode: formData.pincode,
          city: formData.city,
          state: formData.state,
          fullAddress: fullAddress
        });
        
        // Extract addressId from response (handling both object and text responses)
        const addressId = (typeof addressResponse === 'object' && addressResponse !== null) 
          ? addressResponse.id 
          : addressResponse;

        setSavedAddressId(addressId);

        // PLACE ORDER IMMEDIATELY after adding address
        // Body: { "addressId": 7 } as per user request
        const orderResponse = await api.placeOrderApi({ addressId: addressId });
        setCreatedOrder(orderResponse);

        setStep('payment');
      } catch (error) {
        console.error("Failed to save address or place order", error);
        alert("⚠️ Error: Failed to process your request. Please check your details and try again.");
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleOrderPlacement = async () => {
    setIsProcessing(true);

    try {
      // Use the already created order from handleContinueToPayment
      const currentOrder = createdOrder;
      
      if (!currentOrder) {
        throw new Error("Order details not found. Please try again from the address step.");
      }

      if (paymentMethod.startsWith('ONLINE')) {
        const res = await loadRazorpay();
        if (!res) {
          alert('Razorpay SDK failed to load. Are you online?');
          setIsProcessing(false);
          return;
        }

        // Get Razorpay Order Details from Backend
        const paymentData = await api.createOnlineOrderApi(currentOrder.id || currentOrder.orderId);
        
        const options = {
          key: paymentData.key,
          amount: paymentData.amount,
          currency: paymentData.currency,
          name: "Mandesh Kirana",
          description: "Grocery Order Payment",
          order_id: paymentData.razorpayOrderId,
          handler: async function (response) {
            // Payment success! Verify with backend
            try {
              setIsProcessing(true);
              await api.verifyOnlineOrderApi({
                orderId: currentOrder.id || currentOrder.orderId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature
              });
              processSuccess(currentOrder);
            } catch (err) {
              console.error("Payment verification failed", err);
              alert("⚠️ Error: Payment verification failed.");
              setIsProcessing(false);
            }
          },
          prefill: {
            name: user?.name || formData.name,
            email: user?.email || "",
            contact: formData.phone,
            method: paymentMethod === 'ONLINE_UPI' ? 'upi' : undefined
          },
          theme: {
            color: "#2b5c3f"
          }
        };

        // Strictly enforce UPI if selected
        if (paymentMethod === 'ONLINE_UPI') {
          options.config = {
            display: {
              blocks: {
                upi: {
                  name: "Pay via UPI (GPay, PhonePe, Paytm)",
                  instruments: [{ method: "upi" }]
                }
              },
              sequence: ["block.upi"],
              preferences: { show_default_blocks: false }
            }
          };
        }

        const paymentObject = new window.Razorpay(options);
        paymentObject.open();
        setIsProcessing(false);
      } else {
        // COD Payment
        await api.confirmCodOrderApi(currentOrder.id || currentOrder.orderId);
        processSuccess(currentOrder);
      }
    } catch (error) {
      console.error("Order placement or Payment failed", error);
      
      let errorMessage = "Order placement or Payment failed. Please try again.";
      
      // Check if the error contains a specific message from the backend
      if (error.message && error.message.includes(" - {")) {
        try {
          const jsonPart = error.message.split(" - ")[1];
          const parsedError = JSON.parse(jsonPart);
          if (parsedError.message) {
            errorMessage = parsedError.message;
          }
        } catch (e) {
          console.error("Error parsing backend error message", e);
        }
      } else if (error.message) {
        errorMessage = error.message;
      }

      alert("⚠️ Error: " + errorMessage);
      setIsProcessing(false);
    }
  };

  const processSuccess = (order) => {
    const orderToUse = order || createdOrder;
    // Award 1 point per 100 Rs
    const earnedPoints = Math.floor(grandTotal / 100);
    if (earnedPoints > 0) {
      addRewardPoints(earnedPoints);
    }

    // Create Order Object for Context/UI
    const newOrder = {
      id: orderToUse?.id || orderToUse?.orderId || `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      items: [...cartItems],
      total: grandTotal,
      status: 'Order Placed',
      deliveryDate: 'Arriving in 15-20 mins',
      paymentMethod: paymentMethod
    };
    addOrder(newOrder);

    setStep('success');
    setIsProcessing(false);
    
    setTimeout(() => {
      clearCart();
      setIsCheckoutModalOpen(false);
      setStep('address'); 
      setFormData({ 
        name: user?.name || '', 
        phone: '', 
        pincode: '', 
        city: 'Pune', 
        state: 'Maharashtra', 
        flat: '', 
        building: '', 
        area: '' 
      }); 
    }, 3000);
  };

  const inputClass = (field) => `w-full pl-10 pr-4 py-3 bg-gray-50 border-2 rounded-xl outline-none focus:bg-white transition-all text-sm ${errors[field] ? 'border-red-500 bg-red-50' : 'border-gray-100 focus:border-[#2b5c3f]'}`;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 font-sans animate-fade-in shadow-2xl">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
        onClick={() => setIsCheckoutModalOpen(false)}
      />

      {/* Modal Container */}
      <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden relative z-10 flex flex-col md:flex-row h-auto max-h-[90vh]">
        
        {cartItems.length === 0 && step !== 'success' ? (
          <div className="w-full py-20 flex flex-col items-center justify-center text-center p-10">
             <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                <MapPin className="w-10 h-10 text-gray-300" />
             </div>
             <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Cart is Empty</h2>
             <p className="text-gray-500 mb-8 max-w-xs">Please add some items from our collection before checking out.</p>
             <button 
               onClick={() => {
                 setIsCheckoutModalOpen(false);
                 window.scrollTo({ top: 0, behavior: 'smooth' });
               }}
               className="bg-[#2b5c3f] text-white font-extrabold py-3 px-10 rounded-xl shadow-lg transition-all hover:scale-105 active:scale-95"
             >
               START SHOPPING
             </button>
          </div>
        ) : (
          <>
            {/* Step 1: Address View */}
            {step === 'address' && (
              <>
                {/* Left: Map View (40% Desktop) */}
                <div className="hidden md:block w-[40%] bg-gray-100 relative overflow-hidden group">
                   <iframe 
                     title="Google Map Selection"
                     width="100%" 
                     height="100%" 
                     frameBorder="0" 
                     style={{ border: 0 }} 
                     src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d119066.398503!2d72.822295!3d21.170240!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sin!4v1700000000000" 
                     allowFullScreen
                   ></iframe>
                   <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-4 py-2 rounded-xl shadow-sm border border-gray-100 flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-[10px] font-bold text-gray-800 uppercase tracking-wider">Live Location Active</span>
                   </div>
                </div>

                {/* Right: Address Form (60% Desktop) */}
                <div className="w-full md:w-[60%] flex flex-col p-6 md:p-10 lg:p-12 overflow-y-auto custom-scrollbar">
                   <div className="flex justify-between items-start mb-8">
                      <div>
                        <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Complete Address</h2>
                        <p className="text-sm text-gray-400 font-medium">Fields are mandatory for faster delivery.</p>
                      </div>
                      <button onClick={() => setIsCheckoutModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <X className="w-6 h-6 text-gray-400" />
                      </button>
                   </div>

                   <div className="space-y-6 flex-1">
                      {/* Address Type */}
                      <div className="grid grid-cols-3 gap-3">
                        {['home', 'work', 'other'].map(type => (
                          <button 
                            key={type}
                            onClick={() => setAddressType(type)}
                            className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all gap-1.5 ${addressType === type ? 'border-[#2b5c3f] bg-green-50 text-[#2b5c3f]' : 'border-gray-100 text-gray-400'}`}
                          >
                             {type === 'home' ? <Home className="w-5 h-5" /> : type === 'work' ? <Briefcase className="w-5 h-5" /> : <User className="w-5 h-5" />}
                             <span className="text-[10px] font-bold uppercase">{type}</span>
                          </button>
                        ))}
                      </div>

                      <div className="space-y-4">
                        <div className="relative group">
                          <input 
                            type="text" 
                            placeholder="Full Name" 
                            value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                            className={inputClass('name')} 
                            style={{ paddingLeft: '1rem' }}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                           <div className="relative group">
                             <input 
                               type="text" 
                               placeholder="Pincode (e.g. 411001)" 
                               value={formData.pincode}
                               onChange={(e) => setFormData({...formData, pincode: e.target.value.replace(/\D/g, '').slice(0, 6)})}
                               className={inputClass('pincode')} 
                               style={{ paddingLeft: '1rem' }}
                             />
                           </div>
                           <div className="relative group">
                             <input 
                               type="text" 
                               placeholder="City" 
                               value={formData.city}
                               disabled
                               className="w-full px-4 py-3 bg-gray-100 border-2 border-gray-100 rounded-xl outline-none text-gray-500 text-sm cursor-not-allowed font-bold" 
                             />
                           </div>
                        </div>
                        <div className="relative group">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Building2 className="w-4 h-4 text-gray-400 group-focus-within:text-[#2b5c3f]" />
                          </div>
                          <input 
                            type="text" 
                            placeholder="Flat / House / Office No." 
                            value={formData.flat}
                            onChange={(e) => setFormData({...formData, flat: e.target.value})}
                            className={inputClass('flat')} 
                          />
                        </div>
                        <div className="relative group">
                          <input 
                            type="text" 
                            placeholder="Building / Apartment Name" 
                            value={formData.building}
                            onChange={(e) => setFormData({...formData, building: e.target.value})}
                            className={inputClass('building')} 
                            style={{ paddingLeft: '1rem' }}
                          />
                        </div>
                        <div className="relative group">
                           <input 
                            type="text" 
                            placeholder="Area / Sector / Locality" 
                            value={formData.area}
                            onChange={(e) => setFormData({...formData, area: e.target.value})}
                            className={inputClass('area')} 
                            style={{ paddingLeft: '1rem' }}
                          />
                        </div>
                        <div className="relative group">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Phone className="w-4 h-4 text-gray-400 group-focus-within:text-[#2b5c3f]" />
                          </div>
                          <input 
                            type="tel" 
                            placeholder="10-digit Mobile Number" 
                            value={formData.phone}
                            onChange={(e) => setFormData({...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10)})}
                            className={inputClass('phone')} 
                          />
                        </div>
                      </div>
                      
                      {Object.keys(errors).length > 0 && (
                        <p className="text-red-500 text-xs font-bold animate-pulse">! Please fill all mandatory fields correctly</p>
                      )}
                   </div>

                   <div className="mt-10 pt-6 border-t border-gray-100">
                      <button 
                        onClick={handleContinueToPayment}
                        className="w-full bg-[#f59e0b] hover:bg-yellow-500 text-white font-extrabold text-lg py-4 rounded-2xl shadow-xl transition-all flex items-center justify-center gap-3 active:scale-95"
                      >
                        CONTINUE TO PAYMENT <ChevronRight className="w-5 h-5" />
                      </button>
                   </div>
                </div>
              </>
            )}

            {/* Step 2: Payment View */}
            {step === 'payment' && (
              <div className="w-full flex flex-col p-6 md:p-10 animate-fade-in overflow-y-auto">
                 <div className="flex justify-between items-center mb-8 border-b border-gray-100 pb-4">
                    <button onClick={() => setStep('address')} className="flex items-center gap-2 text-gray-500 hover:text-[#2b5c3f] font-bold text-sm transition-colors">
                       <ArrowLeft className="w-4 h-4" /> Back to Address
                    </button>
                    <button onClick={() => setIsCheckoutModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <X className="w-6 h-6 text-gray-400" />
                    </button>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    {/* Left: Payment Options */}
                    <div className="space-y-6">
                       <h2 className="text-xl font-extrabold text-gray-900 mb-6">Select Payment Method</h2>
                       
                         <div className="space-y-3">
                          {/* COD Option */}
                          <div 
                            onClick={() => setPaymentMethod('COD')}
                            className={`p-4 border-2 rounded-2xl flex items-center gap-4 cursor-pointer group hover:bg-green-100 transition-all shadow-sm ${paymentMethod === 'COD' ? 'border-[#2b5c3f] bg-green-50' : 'border-gray-100 bg-white'}`}
                          >
                             <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-md ${paymentMethod === 'COD' ? 'bg-white text-[#2b5c3f]' : 'bg-gray-50 text-gray-400'}`}>
                                <Truck className="w-6 h-6" />
                             </div>
                             <div className="flex-1">
                                <p className={`font-extrabold ${paymentMethod === 'COD' ? 'text-gray-900' : 'text-gray-600'}`}>Cash on Delivery (COD)</p>
                                <p className="text-xs text-[#2b5c3f] opacity-70">Pay when you receive your Kirana</p>
                             </div>
                             <div className={`w-6 h-6 border-2 rounded-full flex items-center justify-center ${paymentMethod === 'COD' ? 'border-[#2b5c3f]' : 'border-gray-300'}`}>
                                {paymentMethod === 'COD' && <div className="w-2.5 h-2.5 bg-[#2b5c3f] rounded-full"></div>}
                             </div>
                          </div>

                          {/* UPI Option */}
                          <div 
                            onClick={() => setPaymentMethod('ONLINE_UPI')}
                            className={`p-4 border-2 rounded-2xl flex items-center gap-4 cursor-pointer transition-all ${paymentMethod === 'ONLINE_UPI' ? 'border-[#2b5c3f] bg-green-50' : 'border-gray-100 bg-white'}`}
                          >
                             <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-md ${paymentMethod === 'ONLINE_UPI' ? 'bg-white text-[#2b5c3f]' : 'bg-gray-50 text-orange-500'}`}>
                                <Wallet className="w-6 h-6" />
                             </div>
                             <div className="flex-1">
                                <p className={`font-extrabold ${paymentMethod === 'ONLINE_UPI' ? 'text-gray-900' : 'text-gray-600'}`}>UPI (GPay, PhonePe, Paytm)</p>
                                <p className="text-[10px] text-gray-400">Fast & Secure UPI payments</p>
                             </div>
                             <div className={`w-6 h-6 border-2 rounded-full flex items-center justify-center ${paymentMethod === 'ONLINE_UPI' ? 'border-[#2b5c3f]' : 'border-gray-300'}`}>
                                {paymentMethod === 'ONLINE_UPI' && <div className="w-2.5 h-2.5 bg-[#2b5c3f] rounded-full"></div>}
                             </div>
                          </div>

                          {/* Card/Netbanking Option */}
                          <div 
                            onClick={() => setPaymentMethod('ONLINE_CARD')}
                            className={`p-4 border-2 rounded-2xl flex items-center gap-4 cursor-pointer transition-all ${paymentMethod === 'ONLINE_CARD' ? 'border-[#2b5c3f] bg-green-50' : 'border-gray-100 bg-white'}`}
                          >
                             <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-md ${paymentMethod === 'ONLINE_CARD' ? 'bg-white text-[#2b5c3f]' : 'bg-gray-50 text-blue-500'}`}>
                                <CreditCard className="w-6 h-6" />
                             </div>
                             <div className="flex-1">
                                <p className={`font-extrabold ${paymentMethod === 'ONLINE_CARD' ? 'text-gray-900' : 'text-gray-600'}`}>Cards / Net Banking</p>
                                <p className="text-[10px] text-gray-400">Visa, Mastercard, RuPay & all banks</p>
                             </div>
                             <div className={`w-6 h-6 border-2 rounded-full flex items-center justify-center ${paymentMethod === 'ONLINE_CARD' ? 'border-[#2b5c3f]' : 'border-gray-300'}`}>
                                {paymentMethod === 'ONLINE_CARD' && <div className="w-2.5 h-2.5 bg-[#2b5c3f] rounded-full"></div>}
                             </div>
                          </div>
                       </div>
                    </div>

                    {/* Right: Bill Summary */}
                    <div className="bg-gray-50 rounded-3xl p-6 lg:p-8 flex flex-col">
                       <h3 className="font-extrabold text-gray-800 text-lg mb-6 border-b border-gray-200 pb-4 tracking-tight">Order Summary</h3>
                       <div className="space-y-4 text-sm font-medium text-gray-500 mb-8 flex-1">
                          <div className="flex justify-between items-center bg-white p-3 rounded-xl border border-gray-100">
                            <span>Item Total ({cartItems.length} items)</span>
                            <span className="text-gray-900">₹{itemTotal}</span>
                          </div>
                          <div className="flex justify-between items-center bg-white p-3 rounded-xl border border-gray-100">
                            <span>Handling Fee</span>
                            <span className="text-gray-900">₹{handlingFee}</span>
                          </div>
                          <div className="flex justify-between items-center bg-white p-3 rounded-xl border border-gray-100">
                            <span>Delivery Fee</span>
                            <span className={deliveryFee === 0 ? "text-green-600 font-bold" : "text-gray-900"}>{deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}</span>
                          </div>
                       </div>

                       <div className="bg-[#2b5c3f] rounded-2xl p-6 text-white shadow-lg">
                          <div className="flex justify-between items-center mb-6">
                             <span className="font-bold uppercase tracking-widest text-xs opacity-70">Total Amount Payable</span>
                             <span className="text-3xl font-extrabold tracking-tight">₹{grandTotal}</span>
                          </div>
                          <button 
                            onClick={handleOrderPlacement}
                            disabled={isProcessing}
                            className={`w-full bg-[#f59e0b] hover:bg-yellow-500 text-white font-extrabold py-4 px-4 rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-3 ${isProcessing ? 'opacity-70 cursor-not-allowed' : ''}`}
                          >
                            {isProcessing ? 'PROCESSING...' : 'PLACE ORDER NOW'} <CheckCircle2 className="w-5 h-5" />
                          </button>
                       </div>
                    </div>
                 </div>
              </div>
            )}

            {/* Step Success */}
            {step === 'success' && (
               <div className="w-full py-20 flex flex-col items-center justify-center text-center animate-fade-in p-10">
                  <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6 animate-bounce shadow-inner">
                    <CheckCircle2 className="w-12 h-12 text-green-600" />
                  </div>
                  <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Order Placed Successfully!</h2>
                  <p className="text-gray-500 max-w-sm mb-4">Your Mandesh Kirana will be at your doorstep in under 15 minutes.</p>
                  <div className="bg-yellow-50 text-[#f59e0b] font-bold px-4 py-2 rounded-full text-xs">
                     Redirecting back to Home...
                  </div>
               </div>
            )}
          </>
        )}

      </div>
    </div>
  );
}
