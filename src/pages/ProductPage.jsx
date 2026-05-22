import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronRight, Plus, Minus, Star, ShieldCheck, Clock, CheckCircle, Loader2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import api from '../services/api';

export default function ProductPage() {
  const { productId } = useParams();
  const { addToCart, updateQuantity, getQuantity } = useCart();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [relatedProducts, setRelatedProducts] = useState([]);

  useEffect(() => {
    const fetchProductDetails = async () => {
      setLoading(true);
      try {
        const prod = await api.getProductById(productId);
        setProduct(prod);

        if (prod && prod.categoryId) {
          // Fetch related products using categoryId
          const related = await api.getProductsByCategory(prod.categoryId, { size: 5 });
          // Filter out current product and keep only 4
          setRelatedProducts(related.filter(p => String(p.id) !== String(prod.id)).slice(0, 4));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProductDetails();
  }, [productId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-12 h-12 text-[#2b5c3f] animate-spin" />
      </div>
    );
  }
  
  if (!product) {
    return <div className="p-16 text-center text-xl text-gray-500">Product not found</div>;
  }
  
  const quantity = getQuantity(product.id);
  const discount = product.oldPrice ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;

  return (
    <div className="bg-gray-50 min-h-screen pb-16">
      
      {/* Breadcrumbs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <nav className="flex text-sm text-gray-500 overflow-x-auto whitespace-nowrap hide-scrollbar">
          <Link to="/" className="hover:text-[#2b5c3f]">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 flex-shrink-0" />
          {product.categoryName && (
            <>
              <Link to={`/category/${product.categoryId}`} className="hover:text-[#2b5c3f]">
                {product.categoryName}
              </Link>
              <ChevronRight className="w-4 h-4 mx-2 flex-shrink-0" />
            </>
          )}
          <span className="text-gray-900 font-medium truncate">{product.name}</span>
        </nav>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-2">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2">
            
            {/* Left Side: Product Image Layout */}
            <div className="bg-gray-50/50 p-8 flex items-center justify-center relative min-h-[400px]">
              {discount > 0 && (
                <div className="absolute top-6 left-6 bg-red-500 text-white text-sm font-bold px-3 py-1.5 rounded-lg shadow-sm">
                  {discount}% OFF
                </div>
              )}
              {product.badge && (
                <div className="absolute top-6 left-6 bg-[#f59e0b] text-white text-sm font-bold px-3 py-1.5 rounded-lg shadow-sm">
                  {product.badge}
                </div>
              )}
              <img 
                src={product.image} 
                alt={product.name} 
                className="max-w-full max-h-[500px] object-contain drop-shadow-sm mix-blend-multiply"
              />
            </div>

            {/* Right Side: Product Details & Cart Controls */}
            <div className="p-8 lg:p-12 border-t md:border-t-0 md:border-l border-gray-100 flex flex-col">
              
              <div className="mb-6">
                <nav className="flex text-xs font-semibold text-gray-400 tracking-widest uppercase mb-2">
                   {product.brand || "Mandesh Quality"}
                </nav>
                <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 leading-tight mb-3">
                  {product.name}
                </h1>
                <p className="text-gray-600 mb-4">{product.description}</p>
                
                <div className="flex items-center space-x-4 mb-4 text-sm">
                  <div className="flex items-center text-yellow-500 bg-yellow-50 px-2 py-1 rounded">
                    <Star className="w-4 h-4 fill-current mr-1" />
                    <span className="font-bold">{product.rating || '4.5'}</span>
                  </div>
                  <span className="text-gray-500 font-medium bg-gray-100 px-3 py-1 rounded">
                    {product.unit || '1 Unit'}
                  </span>
                </div>
              </div>

              <div className="border-t border-b border-gray-100 py-6 mb-6">
                <div className="flex flex-col mb-4">
                  {product.oldPrice && (
                    <span className="text-sm text-gray-400 line-through mb-1">MRP: ₹{product.oldPrice}</span>
                  )}
                  <div className="flex items-end gap-3">
                    <span className="text-4xl font-extrabold text-gray-900">
                      ₹{product.price}
                    </span>
                    <span className="text-sm text-gray-500 mb-1">(Inclusive of all taxes)</span>
                  </div>
                </div>

                {/* Add to Cart Actions */}
                <div className="mt-6 w-full max-w-sm">
                  {quantity === 0 ? (
                     <button 
                       onClick={() => addToCart(product)}
                       className="w-full bg-[#f59e0b] hover:bg-yellow-500 text-white font-bold text-lg py-4 px-8 rounded-xl shadow-md transition-all flex items-center justify-center transform hover:-translate-y-0.5"
                     >
                       ADD TO CART
                     </button>
                  ) : (
                    <div className="w-full bg-green-50 border-2 border-[#2b5c3f] text-[#2b5c3f] font-bold text-xl py-3 px-6 rounded-xl shadow-sm flex items-center justify-between">
                      <button 
                        onClick={() => updateQuantity(product.id, -1)}
                        className="w-10 h-10 flex items-center justify-center hover:bg-[#2b5c3f]/10 rounded-lg transition-colors"
                      >
                        <Minus strokeWidth={3} className="w-5 h-5" />
                      </button>
                      <span className="w-12 text-center text-2xl">{quantity}</span>
                      <button 
                        onClick={() => updateQuantity(product.id, 1)}
                        className="w-10 h-10 flex items-center justify-center hover:bg-[#2b5c3f]/10 rounded-lg transition-colors"
                      >
                        <Plus strokeWidth={3} className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Marketing Points - Why Mandesh */}
              <div className="mt-auto pt-4 space-y-4">
                <h3 className="font-semibold text-gray-900 mb-2">Why Mandesh?</h3>
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#f59e0b] flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900 text-sm">Superfast Delivery</p>
                    <p className="text-xs text-gray-500 mt-0.5">Your order will be at your doorstep in under 15 minutes.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#2b5c3f] flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900 text-sm">Best Prices & Offers</p>
                    <p className="text-xs text-gray-500 mt-0.5">Cheaper prices than your local supermarket on select items.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900 text-sm">Wide Assortment</p>
                    <p className="text-xs text-gray-500 mt-0.5">Choose from 5000+ Kirana & Grocery products across all categories.</p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Related Products Scroller */}
        {relatedProducts.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Similar Products You Might Like</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {relatedProducts.map(relProduct => (
                <ProductCard key={relProduct.id} product={relProduct} />
              ))}
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
