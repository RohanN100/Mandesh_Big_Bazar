import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  DollarSign,
  Wallet,
  ArrowUpRight,
  RefreshCcw,
  CircleDollarSign,
  Briefcase,
  Trophy,
  PackageCheck,
  ChevronRight,
  Target
} from 'lucide-react';
import api from '../services/api';

const RevenueCard = ({ title, value, icon: Icon, color, subtitle }) => (
  <div className={`relative overflow-hidden bg-white p-8 rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-100 group hover:scale-[1.02] transition-all duration-500`}>
    <div className={`absolute -right-4 -bottom-4 opacity-5 group-hover:scale-125 transition-transform duration-700`}>
      <Icon className="w-40 h-40" />
    </div>
    
    <div className="relative z-10 space-y-6">
      <div className={`w-16 h-16 rounded-3xl bg-${color}-50 flex items-center justify-center text-${color}-600 shadow-inner group-hover:rotate-6 transition-transform`}>
        <Icon className="w-8 h-8" />
      </div>
      
      <div>
        <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.3em] mb-1">{title}</p>
        <h3 className="text-4xl font-black text-gray-900 tracking-tighter">
          ₹{parseFloat(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </h3>
        <p className="text-xs font-bold text-gray-400 mt-2 flex items-center gap-2">
          <TrendingUp className="w-3 h-3 text-green-500" />
          {subtitle}
        </p>
      </div>
    </div>
  </div>
);

export default function AdminHome() {
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [paidRevenue, setPaidRevenue] = useState(0);
  const [conversionRate, setConversionRate] = useState(0);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [total, paid, products, conversionData] = await Promise.all([
        api.getTotalRevenueApi(),
        api.getPaidRevenueApi(),
        api.getTopProductsApi(),
        api.getRevenueConversionApi()
      ]);
      setTotalRevenue(total);
      setPaidRevenue(paid);
      setTopProducts(Array.isArray(products) ? products : []);
      setConversionRate(conversionData.conversionPercentage || 0);
    } catch (error) {
      console.error("Failed to fetch dashboard analytics", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
        <RefreshCcw className="w-10 h-10 text-[#2b5c3f] animate-spin" />
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest animate-pulse">Analyzing Revenue Conversion...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-fade-in max-w-6xl mx-auto py-10">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-4">
        <div>
          <h2 className="text-4xl font-black text-gray-900 tracking-tight">Financial Overview</h2>
          <p className="text-gray-500 font-bold mt-1 uppercase text-[10px] tracking-widest">Real-time revenue monitoring & analytics</p>
        </div>
        <button 
          onClick={fetchDashboardData}
          className="flex items-center gap-3 px-6 py-3 bg-[#2b5c3f] text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-[#1f422e] transition-all shadow-lg active:scale-95"
        >
          <RefreshCcw className="w-4 h-4" /> Refresh Dashboard
        </button>
      </div>

      {/* Main Revenue Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 px-4">
        <RevenueCard 
          title="Total Gross Revenue"
          value={totalRevenue}
          icon={CircleDollarSign}
          color="blue"
          subtitle="Total value of all orders generated"
        />
        <RevenueCard 
          title="Net Paid Revenue"
          value={paidRevenue}
          icon={Briefcase}
          color="green"
          subtitle="Revenue from confirmed/paid transactions"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 px-4">
        {/* Conversion Rate Card */}
        <div className="bg-gradient-to-br from-[#2b5c3f] to-[#1f422e] p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden flex flex-col justify-between">
           <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
           <div className="relative z-10 space-y-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/10">
                <Target className="w-3 h-3 text-green-400" /> Revenue Conversion
              </div>
              <div>
                <div className="text-7xl font-black tracking-tighter">
                  {conversionRate.toFixed(4)}%
                </div>
                <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mt-2">Current Conversion Rate</p>
              </div>
              <p className="text-sm font-medium text-white/60 leading-relaxed">
                The percentage of total gross revenue that has been successfully converted into confirmed payments.
              </p>
           </div>
        </div>

        {/* Top Selling Products Section */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[3rem] shadow-xl shadow-gray-200/50 border border-gray-100 relative overflow-hidden">
           <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-black text-gray-900 tracking-tight flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-orange-400" /> Top Selling Units
                </h3>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Highest velocity products by volume</p>
              </div>
              <div className="p-3 bg-orange-50 rounded-2xl">
                 <PackageCheck className="w-5 h-5 text-orange-500" />
              </div>
           </div>

           <div className="space-y-4">
              {topProducts.length > 0 ? (
                topProducts.map((product, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl hover:bg-white hover:shadow-lg transition-all duration-300 border border-transparent hover:border-gray-100 group">
                    <div className="flex items-center gap-4">
                       <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs ${idx === 0 ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-400'}`}>
                          {idx + 1}
                       </div>
                       <div>
                          <p className="text-sm font-black text-gray-900">{product.productName}</p>
                          <p className="text-[10px] font-bold text-gray-400 uppercase">Sales Volume</p>
                       </div>
                    </div>
                    <div className="text-right">
                       <p className="text-lg font-black text-[#2b5c3f]">{product.quantity}</p>
                       <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Units Sold</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-20 text-center">
                   <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">No sales data recorded yet</p>
                </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
}
