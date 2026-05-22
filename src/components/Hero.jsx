import React, { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

export default function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [bubbles, setBubbles] = useState([]);

  const heroImages = [
    {
      src: "/banner1.jpg.png",
      alt: "Premium Indian Kirana & Spices"
    },
    {
      src: "/banner2.jpg.png",
      alt: "Organic Fruits & Vegetables"
    },
    {
      src: "/banner3.jpg.png",
      alt: "Quality Pulses & Grains"
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % heroImages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [heroImages.length]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Add a new bubble
    const newBubble = {
      id: Date.now() + Math.random(),
      x,
      y,
      size: Math.random() * 8 + 4, // Reduced size
      moveX: (Math.random() - 0.5) * 150, // Random X direction
      moveY: (Math.random() - 0.5) * 150, // Random Y direction
    };

    setBubbles(prev => [...prev.slice(-20), newBubble]); // Increased count for better effect
  };

  return (
    <div 
      onMouseMove={handleMouseMove}
      className="relative bg-[#2b5c3f] overflow-hidden min-h-[600px] md:min-h-0 flex items-center cursor-default"
    >
      {/* Interactive Bubbles Layer */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
        <AnimatePresence>
          {bubbles.map((bubble) => (
            <motion.div
              key={bubble.id}
              initial={{ opacity: 0.8, scale: 0, x: bubble.x, y: bubble.y }}
              animate={{ 
                opacity: 0, 
                scale: 1, 
                x: bubble.x + bubble.moveX,
                y: bubble.y + bubble.moveY 
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="absolute rounded-full border border-white/40 bg-white/20 backdrop-blur-[1px]"
              style={{ 
                width: bubble.size, 
                height: bubble.size,
                left: 0,
                top: 0
              }}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Decorative SVG Pattern */}
      <div className="absolute inset-0 opacity-10">
        <svg className="absolute left-0 top-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <polygon fill="currentColor" points="0 100 100 0 100 100" className="text-white"/>
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="py-16 md:py-24 lg:py-32 flex flex-col md:flex-row items-center gap-12">
          
          <div className="w-full md:w-1/2 space-y-8 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-white backdrop-blur-sm text-sm font-medium">
              <span className="flex h-2 w-2 rounded-full bg-[#f59e0b] shadow-[0_0_10px_#f59e0b]"></span>
              Premium Quality Kirana
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-black text-white leading-tight tracking-tight">
              Indian Staples Delivered <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400">To Your Door</span>
            </h1>
            <p className="text-lg md:text-xl text-green-50/80 max-w-lg font-medium leading-relaxed">
              Stock up your Indian kitchen with the finest spices, pulses, rice, and daily necessities. Authentic taste starts here.
            </p>
            <div className="flex items-center gap-4">
              <Link to="/about" className="bg-[#f59e0b] hover:bg-yellow-500 text-white font-black py-4 px-10 rounded-2xl transition-all shadow-xl hover:shadow-yellow-500/30 hover:-translate-y-1 flex items-center gap-2 uppercase tracking-widest text-xs">
                Discover Mandesh
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button 
                onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-white/10 hover:bg-white/20 text-white font-black py-4 px-10 rounded-2xl transition-all backdrop-blur-sm border border-white/10 uppercase tracking-widest text-xs"
              >
                View Staples
              </button>
            </div>
          </div>

          <div className="w-full md:w-1/2 relative">
            <div className="absolute -inset-4 bg-gradient-to-r from-orange-400/20 to-yellow-400/20 blur-3xl opacity-50 rounded-full animate-pulse"></div>
            
            {/* Carousel Container */}
            <div className="relative z-10 w-full aspect-[4/3] rounded-[2rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.3)] border-4 border-white/10 group">
              <div className="relative w-full h-full flex transition-transform duration-1000 ease-in-out" style={{ transform: `translateX(-${activeIndex * 100}%)` }}>
                {heroImages.map((image, index) => (
                  <div key={index} className="w-full h-full flex-shrink-0">
                    <img 
                      src={image.src} 
                      alt={image.alt} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                ))}
              </div>

              {/* Slider Dots */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3 z-20">
                {heroImages.map((_, index) => (
                  <button 
                    key={index}
                    onClick={() => setActiveIndex(index)}
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                       activeIndex === index ? 'w-8 bg-white shadow-lg' : 'w-2 bg-white/40 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
