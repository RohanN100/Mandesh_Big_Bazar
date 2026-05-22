import React from 'react';
import { Link } from 'react-router-dom';
import { Package, Truck, Heart, ShieldCheck, Star, Users, Award, Sprout, ChevronRight, Quote } from 'lucide-react';

export default function About() {
  const stats = [
    { label: 'Happy Families', value: '10K+', icon: Users },
    { label: 'Organic Products', value: '500+', icon: Sprout },
    { label: 'Tradition (Years)', value: '25+', icon: Award },
    { label: 'Delivery Guarantee', value: '15 min', icon: Truck },
  ];

  const values = [
    { 
      title: 'Uncompromised Purity', 
      desc: 'We source directly from farms to ensure every grain and spice is free from adulterants.',
      icon: ShieldCheck,
      color: 'text-green-600',
      bg: 'bg-green-50'
    },
    { 
      title: 'Heritage Sourcing', 
      desc: 'Our spices are hand-picked from regions known for their history and authenticity.',
      icon: Star,
      color: 'text-orange-600',
      bg: 'bg-orange-50'
    },
    { 
      title: 'Modern Convenience', 
      desc: 'The traditional "Kirana" experience, modernized for your rapid lifestyle.',
      icon: Package,
      color: 'text-blue-600',
      bg: 'bg-blue-50'
    },
    { 
      title: 'Rooted in Care', 
      desc: 'We are more than a store; we are a partner in your family\'s health and wellbeing.',
      icon: Heart,
      color: 'text-red-500',
      bg: 'bg-red-50'
    }
  ];

  return (
    <div className="bg-white selection:bg-orange-200">
      {/* 1. HERO SECTION */}
      <section className="relative h-[600px] flex items-center justify-center overflow-hidden">
        {/* Animated Background Overlay */}
        <div className="absolute inset-0 bg-[#2b5c3f]/90 z-10 backdrop-blur-[2px]"></div>
        <img 
          src="https://images.unsplash.com/photo-1596524430615-b46475ddff6e?auto=format&fit=crop&w=1920&q=80" 
          alt="Authentic Spices" 
          className="absolute inset-0 w-full h-full object-cover scale-110 animate-slow-zoom"
        />
        
        <div className="relative z-20 max-w-7xl mx-auto px-4 text-center">
           <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-yellow-500/20 border border-yellow-500/30 mb-8 animate-fade-in-down">
              <Star className="w-4 h-4 text-yellow-500 fill-current" />
              <span className="text-yellow-500 text-xs font-black uppercase tracking-[0.2em]">Tradition Meets Technology</span>
           </div>
           <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter sm:leading-tight mb-6">
             The Heart of <br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Every Home.</span>
           </h1>
           <p className="max-w-2xl mx-auto text-white/70 font-medium text-lg leading-relaxed mb-10">
             Mandesh is not just a grocery store. It is a promise of quality, a legacy of purity, and your bridge to the authentic flavors of India.
           </p>
           <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/" className="px-10 py-4 bg-white text-[#2b5c3f] font-black rounded-2xl shadow-xl hover:bg-yellow-500 hover:text-white transition-all active:scale-95 uppercase tracking-widest text-xs flex items-center justify-center">Explore Items</Link>
              <button 
                onClick={() => document.getElementById('sourcing')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-10 py-4 bg-transparent border-2 border-white/20 text-white font-black rounded-2xl hover:bg-white/10 transition-all uppercase tracking-widest text-xs backdrop-blur-sm"
              >
                Our Sourcing
              </button>
           </div>
        </div>
      </section>

      {/* 2. STATS BAR (Glassmorphism) */}
      <section className="relative z-30 -mt-16 max-w-6xl mx-auto px-4">
         <div className="bg-white/80 backdrop-blur-2xl rounded-[3rem] p-10 shadow-2xl shadow-green-100/50 border border-white flex flex-wrap justify-around items-center gap-8">
            {stats.map((stat, idx) => (
               <div key={idx} className="flex flex-col items-center group">
                  <div className="p-3 bg-gray-50 rounded-2xl mb-4 group-hover:bg-[#2b5c3f] group-hover:text-white transition-all shadow-inner">
                     <stat.icon className="w-6 h-6 text-gray-400 group-hover:text-white" />
                  </div>
                  <span className="text-3xl font-black text-gray-900 leading-none">{stat.value}</span>
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-2">{stat.label}</span>
               </div>
            ))}
         </div>
      </section>

      {/* 3. OUR STORY (Editorial Layout) */}
      <section id="sourcing" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="relative">
               <div className="absolute top-0 left-0 w-20 h-20 bg-yellow-500/10 rounded-full blur-2xl -ml-10 -mt-10"></div>
               <img 
                 className="rounded-3xl shadow-2xl object-cover h-[550px] w-full" 
                 src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=80" 
                 alt="Busy Kirana Market" 
               />
               <div className="absolute -bottom-10 -right-10 bg-[#2b5c3f] p-8 rounded-3xl text-white shadow-2xl hidden md:block max-w-[280px]">
                  <Quote className="w-8 h-8 text-yellow-500 mb-4" />
                  <p className="font-bold text-sm leading-relaxed mb-0 italic">
                    "We realized that the foundation of health starts in the pantry. Mandesh was born to make that foundation unbreakable."
                  </p>
               </div>
            </div>
            <div className="space-y-8">
               <div className="inline-block px-4 py-1.5 bg-green-50 text-[#2b5c3f] rounded-full text-[10px] font-black tracking-[0.2em] uppercase">The Mandesh Story</div>
               <h2 className="text-4xl font-black text-gray-900 tracking-tight leading-tight">
                 Where Purity is <br /> <span className="text-[#2b5c3f]">Non-Negotiable.</span>
               </h2>
               <div className="space-y-6 text-gray-600 font-medium leading-loose text-lg">
                  <p>
                    Founded in the heart of the community, we noticed a growing gap between traditional quality and urban speed. Local stores were fast, but were they pure? Large chains were stocked, but were they authentic?
                  </p>
                  <p>
                    Mandesh fills this gap. We partner directly with farmers in regions like Unjha for cumin, Guntur for red chilies, and Dehradun for basmati rice. No middlemen, no adulterants, just pure goodness delivered in under 15 minutes.
                  </p>
               </div>
               <div className="pt-6">
                  <button className="group flex items-center gap-3 text-[#2b5c3f] font-black uppercase tracking-widest text-sm hover:gap-5 transition-all">
                    MEET THE FOUNDER <ChevronRight className="w-5 h-5" />
                  </button>
               </div>
            </div>
         </div>
      </section>

      {/* 4. VALUES GRID (Premium Cards) */}
      <section className="py-24 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
             <h2 className="text-sm font-black text-orange-500 uppercase tracking-[0.3em] mb-4">Our Core Pillars</h2>
             <p className="text-4xl font-black text-gray-900">What Drives the Mandesh Promise</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((v, idx) => (
              <div key={idx} className="group h-full p-8 bg-white rounded-[2.5rem] shadow-sm border border-gray-100 hover:shadow-2xl hover:border-[#2b5c3f]/20 transition-all duration-500 hover:-translate-y-2 flex flex-col items-center text-center">
                 <div className={`p-5 ${v.bg} rounded-[2rem] mb-6 group-hover:scale-110 transition-transform shadow-inner`}>
                    <v.icon className={`w-8 h-8 ${v.color}`} />
                 </div>
                 <h3 className="text-xl font-black text-gray-900 mb-4">{v.title}</h3>
                 <p className="text-sm text-gray-500 font-medium leading-relaxed mb-6">
                   {v.desc}
                 </p>
                 <div className="mt-auto">
                    <div className="w-8 h-1 bg-gray-100 rounded-full group-hover:w-16 group-hover:bg-[#2b5c3f] transition-all"></div>
                 </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. QUALITY SEAL (Trust Section) */}
      <section className="py-24">
         <div className="max-w-5xl mx-auto px-4">
            <div className="bg-gradient-to-br from-[#2b5c3f] to-[#1a3a28] rounded-[3rem] p-12 md:p-20 text-center relative overflow-hidden shadow-2xl">
               <div className="absolute inset-0 bg-white/5 opacity-20 pointer-events-none"></div>
               <div className="relative z-10">
                  <div className="p-4 bg-yellow-500/20 rounded-full inline-block border border-yellow-500/30 mb-8">
                     <ShieldCheck className="w-12 h-12 text-yellow-500" />
                  </div>
                  <h2 className="text-3xl md:text-5xl font-black text-white mb-8 tracking-tight">100% Quality Inspected.</h2>
                  <p className="text-white/60 text-lg max-w-2xl mx-auto font-medium mb-12">
                    Every packet of Mandesh Kirana undergoes a 12-point quality check. From moisture levels in grains to the essential oil content in spices, we don't settle for "good enough".
                  </p>
                  <Link to="/" className="inline-block px-12 py-5 bg-yellow-500 text-white font-black rounded-2xl shadow-xl transition-all hover:scale-105 hover:bg-yellow-400 active:scale-95 uppercase tracking-widest text-sm">
                    START SHOPPING NOW
                  </Link>
               </div>
            </div>
         </div>
      </section>
    </div>
  );
}
