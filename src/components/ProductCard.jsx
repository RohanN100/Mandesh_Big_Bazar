import { Plus, Minus, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';

export default function ProductCard({ product }) {
  const { addToCart, updateQuantity, getQuantity } = useCart();
  const quantity = getQuantity(product.id);

  // Prevent routing when clicking the cart buttons
  const handleCartClick = (e, action) => {
    e.preventDefault();
    e.stopPropagation();
    action();
  };

  return (
    <Link to={`/product/${product.id}`} className="bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-xl transition-all duration-300 group flex flex-col h-full relative block cursor-pointer">
      {/* Badge */}
      {product.badge ? (
        <span className="absolute top-3 left-3 bg-[#f59e0b] text-white text-xs font-bold px-2 py-1 rounded shadow-sm z-10">
          {product.badge}
        </span>
      ) : product.oldPrice ? (
         <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded shadow-sm z-10">
          {Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)}% OFF
        </span>
      ) : null}
      
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-gray-50/50 p-6 flex justify-center items-center">
        <img 
          src={product.image} 
          alt={product.name} 
          className="w-[85%] h-[85%] object-contain group-hover:scale-110 transition-transform duration-500 will-change-transform"
        />
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center text-xs text-gray-500 mb-1 space-x-1">
           <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
           <span>{product.rating}</span>
           <span className="px-1 text-gray-300">•</span>
           <span>{product.unit}</span>
        </div>
        
        {product.brand && (
          <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1">
            {product.brand}
          </span>
        )}
        <h3 className="font-bold text-gray-800 mb-2 line-clamp-2 leading-snug group-hover:text-[#2b5c3f] transition-colors">
          {product.name}
        </h3>
        
        <div className="mt-auto pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col">
             {product.oldPrice && (
               <span className="text-xs text-gray-400 line-through">₹{product.oldPrice}</span>
             )}
             <span className="font-extrabold text-lg text-[#2b5c3f]">
               ₹{product.price}
             </span>
          </div>
          
          <div className="flex shrink-0">
            {quantity === 0 ? (
              <button 
                onClick={(e) => handleCartClick(e, () => addToCart(product))}
                className="w-full sm:w-auto bg-orange-50 text-[#f59e0b] hover:bg-[#f59e0b] hover:text-white px-4 py-2 rounded-lg font-bold text-sm transition-all shadow-sm"
              >
                ADD 
              </button>
            ) : (
              <div className="flex items-center bg-[#f59e0b] text-white rounded-lg px-2 py-1 shadow-md w-full sm:w-auto justify-between sm:justify-center gap-3">
                <button 
                  onClick={(e) => handleCartClick(e, () => updateQuantity(product.id, -1))}
                  className="w-6 h-6 flex items-center justify-center hover:bg-white/20 rounded transition-colors"
                >
                  <Minus strokeWidth={2.5} className="w-4 h-4" />
                </button>
                <span className="font-bold w-4 text-center text-sm">{quantity}</span>
                <button 
                  onClick={(e) => handleCartClick(e, () => updateQuantity(product.id, 1))}
                  className="w-6 h-6 flex items-center justify-center hover:bg-white/20 rounded transition-colors"
                >
                  <Plus strokeWidth={2.5} className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
