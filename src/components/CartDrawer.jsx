import React, { useMemo } from 'react';
import { X, Plus, Minus, Info, TimerReset, Receipt, Star, ChevronRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function CartDrawer() {
  const { isCartOpen, setIsCartOpen, cartItems, updateQuantity } = useCart();
  const { user, setIsLoginOpen, setIsCheckoutModalOpen } = useAuth();

  // Dynamic Bill Calculation Engine
  const { itemTotal, totalSaved } = useMemo(() => {
    let total = 0;
    let saved = 0;
    cartItems.forEach(item => {
      total += item.price * item.quantity;
      if (item.oldPrice) {
        saved += (item.oldPrice - item.price) * item.quantity;
      }
    });
    return { itemTotal: total, totalSaved: saved };
  }, [cartItems]);

  const handlingFee = 5;
  const deliveryFee = itemTotal >= 500 || itemTotal === 0 ? 0 : 25;
  const grandTotal = itemTotal > 0 ? itemTotal + handlingFee + deliveryFee : 0;

  const handleCheckoutClick = () => {
    if (!user) {
      setIsLoginOpen(true);
    } else {
      setIsCartOpen(false);
      setIsCheckoutModalOpen(true);
    }
  };

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-[50] overflow-hidden font-sans">
      {/* Dimmed Overlay */}
      <div 
        className="absolute inset-0 bg-black/50 transition-opacity duration-300"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Sliding Drawer */}
      <div className="absolute inset-y-0 right-0 max-w-md w-full bg-gray-50 flex flex-col shadow-2xl animate-fade-in-up transform transition-transform duration-300">
        
        {/* Header */}
        <div className="bg-white px-4 py-4 border-b border-gray-200 flex items-center justify-between sticky top-0 z-10 flex-shrink-0">
          <h2 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
            My Cart
            {cartItems.length > 0 && (
              <span className="bg-gray-100 text-gray-600 text-sm font-bold px-2 py-0.5 rounded-full">
                {cartItems.reduce((acc, item) => acc + item.quantity, 0)} items
              </span>
            )}
          </h2>
          <button 
            onClick={() => setIsCartOpen(false)}
            className="p-2 -mr-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6 flex-col flex">
          
          {cartItems.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center opacity-70">
               <Receipt className="w-16 h-16 text-gray-300 mb-4" />
               <p className="text-xl font-bold text-gray-800">Your cart is empty</p>
               <p className="text-gray-500 mt-2">Looks like you haven't added any Kirana to your stash yet.</p>
               <button 
                 onClick={() => {
                   setIsCartOpen(false);
                   window.scrollTo({ top: 0, behavior: 'smooth' });
                 }}
                 className="mt-6 font-bold text-[#2b5c3f] border-2 border-[#2b5c3f] rounded-xl px-6 py-2 hover:bg-[#2b5c3f] hover:text-white transition-colors"
               >
                 Start Shopping
               </button>
            </div>
          ) : (
            <>
              {/* Product List */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-2">
                {cartItems.map((item, idx) => (
                  <div key={item.id} className={`flex items-start gap-4 p-3 ${idx !== 0 ? 'border-t border-gray-100' : ''}`}>
                     <div className="w-16 h-16 rounded overflow-hidden flex-shrink-0 bg-gray-50 border border-gray-100">
                       <img src={item.image} alt={item.name} className="w-full h-full object-contain mix-blend-multiply p-1" />
                     </div>
                     <div className="flex-1 min-w-0">
                       <p className="text-sm font-medium text-gray-800 line-clamp-2 leading-tight">{item.name}</p>
                       <p className="text-xs text-gray-500 mt-1">{item.unit}</p>
                       <div className="flex items-center gap-2 mt-2">
                          <span className="font-extrabold text-gray-900 text-sm">₹{item.price}</span>
                          {item.oldPrice && <span className="text-xs text-gray-400 line-through">₹{item.oldPrice}</span>}
                       </div>
                     </div>
                     
                     {/* Miniature Quantity Control */}
                     <div className="flex items-center bg-[#2b5c3f] text-white rounded-lg px-1.5 py-1 shadow-sm shrink-0 h-8 self-end">
                      <button onClick={() => updateQuantity(item.id, -1)} className="w-6 flex items-center justify-center hover:bg-white/20 rounded">
                        <Minus strokeWidth={3} className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-bold w-5 text-center text-xs">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, 1)} className="w-6 flex items-center justify-center hover:bg-white/20 rounded">
                        <Plus strokeWidth={3} className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Savings Banner */}
              {totalSaved > 0 && (
                <div className="bg-green-50 border border-green-200 text-[#2b5c3f] flex items-center gap-3 p-4 rounded-2xl shadow-sm">
                  <div className="bg-white p-1.5 rounded-full text-green-500 shadow-sm">
                    <Star className="w-5 h-5 fill-current" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">You saved ₹{totalSaved}!</p>
                    <p className="text-xs font-medium text-[#2b5c3f]/80 mt-0.5">Enjoy these Mandesh discounts on your cart.</p>
                  </div>
                </div>
              )}

              {/* Bill Details Box */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <h3 className="font-bold text-gray-900 mb-4 tracking-tight">Bill Details</h3>
                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span>Item Total</span>
                    <span className="font-medium text-gray-800">₹{itemTotal}</span>
                  </div>
                  
                  <div className="flex justify-between items-start">
                    <div className="flex flex-col">
                      <span className="flex items-center gap-1">
                        Delivery Charge <Info className="w-3.5 h-3.5 text-gray-400" />
                      </span>
                      {deliveryFee === 0 && <span className="text-[10px] text-[#2b5c3f] font-bold uppercase mt-1">Free delivery over ₹500</span>}
                    </div>
                    {deliveryFee === 0 ? (
                      <div className="flex items-center gap-2">
                        <span className="text-gray-400 line-through text-xs">₹25</span>
                        <span className="font-bold text-[#2b5c3f]">FREE</span>
                      </div>
                    ) : (
                      <span className="font-medium text-gray-800">₹{deliveryFee}</span>
                    )}
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1">
                      Handling Charge <Info className="w-3.5 h-3.5 text-gray-400" />
                    </span>
                    <span className="font-medium text-gray-800">₹{handlingFee}</span>
                  </div>
                </div>

                <div className="border-t border-dashed border-gray-200 mt-4 pt-4 flex justify-between items-center">
                  <span className="font-extrabold text-gray-900 text-base">Grand Total</span>
                  <span className="font-extrabold text-[#2b5c3f] text-lg">₹{grandTotal}</span>
                </div>
              </div>

              {/* Cancellation Policy */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-start gap-3">
                 <TimerReset className="w-8 h-8 text-gray-400 flex-shrink-0" />
                 <div>
                   <h4 className="font-bold text-sm text-gray-800 mb-1">Cancellation Policy</h4>
                   <p className="text-xs text-gray-500 leading-snug">
                     Orders cannot be cancelled once packed for delivery. In case of unexpected delays, a refund will be provided, if applicable.
                   </p>
                 </div>
              </div>
            </>
          )}

        </div>

        {/* Footer sticky area */}
        {cartItems.length > 0 && (
          <div className="bg-white border-t border-gray-200 p-4 sticky bottom-0 z-10 flex-shrink-0 shadow-[0_-10px_20px_-5px_rgba(0,0,0,0.05)]">
            <button 
              onClick={handleCheckoutClick}
              className="w-full bg-[#f59e0b] hover:bg-yellow-500 text-white font-extrabold text-lg py-4 px-4 rounded-xl shadow-md transition-all flex items-center justify-between group"
            >
               <div className="flex flex-col items-start leading-tight">
                 <span className="text-lg">₹{grandTotal}</span>
                 <span className="text-[10px] uppercase tracking-wider font-bold opacity-90">Total</span>
               </div>
               <span className="flex items-center gap-2 group-hover:gap-3 transition-all">
                 {user ? "Proceed to Checkout" : "Login to Proceed"} <ChevronRight className="w-5 h-5" />
               </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

