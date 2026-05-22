import React from 'react';
import { Truck, ShieldCheck, Clock, Award } from 'lucide-react';

export default function Benefits() {
  const items = [
    {
      icon: Clock,
      title: "15 Minute Delivery",
      desc: "Flash speed delivery for your daily essentials."
    },
    {
      icon: ShieldCheck,
      title: "Purity Guaranteed",
      desc: "Every item is 100% pure and quality tested."
    },
    {
      icon: Award,
      title: "Heritage Quality",
      desc: "Sourced directly from authentic Indian origins."
    },
    {
      icon: Truck,
      title: "Free Shipping",
      desc: "Zero delivery charges on orders above ₹500."
    }
  ];

  return (
    <div className="bg-gray-50/50 py-12 border-y border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {items.map((item, idx) => (
            <div key={idx} className="flex items-center gap-4 group">
              <div className="w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center text-[#2b5c3f] group-hover:bg-[#2b5c3f] group-hover:text-white transition-all duration-300 border border-gray-100">
                <item.icon className="w-7 h-7" />
              </div>
              <div>
                <h4 className="font-extrabold text-gray-900 text-sm uppercase tracking-tight">{item.title}</h4>
                <p className="text-xs text-gray-500 mt-1 font-medium">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
