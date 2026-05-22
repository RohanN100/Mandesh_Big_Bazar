import React, { useMemo } from 'react';
import { X, Gift, Trophy, Star, ChevronRight, Sparkles, TrendingUp, History, Calendar, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

export default function RewardsDashboard() {
  const { isRewardsOpen, setIsRewardsOpen, rewardData, rewardPoints } = useAuth();

  // Fallback data if API hasn't loaded or fails
  const data = useMemo(() => rewardData || {
    currentPoints: rewardPoints || 0,
    eligible: false,
    festivalName: "Mandesh Rewards",
    history: [],
    percentageComplete: 0,
    rewardTitle: "Special Gift Box",
    targetPoints: 5000
  }, [rewardData, rewardPoints]);

  const progressPercent = data.percentageComplete * 100;

  if (!isRewardsOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 font-sans overflow-hidden">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-md transition-opacity duration-300"
        onClick={() => setIsRewardsOpen(false)}
      />

      {/* Dashboard Container */}
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden relative z-10 border border-orange-100 flex flex-col h-auto max-h-[90vh]"
      >
        
        {/* Header Section */}
        <div className="bg-gradient-to-br from-[#2b5c3f] via-[#1a3a28] to-black p-8 text-white relative overflow-hidden">
           {/* Decorative Elements */}
           <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-orange-500/10 rounded-full blur-3xl animate-pulse"></div>
           <div className="absolute bottom-[-20%] left-[-10%] w-64 h-64 bg-green-500/10 rounded-full blur-3xl"></div>
           
           <div className="flex justify-between items-start relative z-10">
              <div className="flex items-center gap-3">
                 <div className="p-3 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 shadow-inner">
                    <Trophy className="w-8 h-8 text-yellow-400" />
                 </div>
                 <div>
                    <h2 className="text-2xl font-black tracking-tight leading-none uppercase">{data.festivalName}</h2>
                    <p className="text-white/60 text-xs font-bold mt-1 tracking-widest flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-yellow-500" /> EXCLUSIVE MEMBER LOYALTY
                    </p>
                 </div>
              </div>
              <button 
                onClick={() => setIsRewardsOpen(false)}
                className="p-2 hover:bg-white/10 rounded-full transition-all border border-white/10 hover:border-white/30"
              >
                <X className="w-6 h-6 text-white/50 hover:text-white" />
              </button>
           </div>

           {/* Points Display */}
           <div className="mt-10 flex flex-col items-center justify-center text-center">
              <span className="text-sm font-bold text-white/40 uppercase tracking-[0.3em] mb-2">Available Balance</span>
              <div className="flex items-baseline gap-2">
                 <span className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-br from-yellow-200 via-yellow-400 to-orange-500 drop-shadow-sm leading-none">
                    {data.currentPoints}
                 </span>
                 <span className="text-yellow-400 font-bold text-xl uppercase tracking-tighter">pts</span>
              </div>
              <div className="mt-4 px-4 py-1.5 bg-yellow-400/10 rounded-full border border-yellow-400/20 flex items-center gap-2">
                 <TrendingUp className="w-4 h-4 text-yellow-400" />
                 <span className="text-yellow-200 text-[10px] font-black uppercase tracking-wider">Earn more for {data.rewardTitle}</span>
              </div>
           </div>
        </div>

        {/* Content Section */}
        <div className="flex-1 p-8 overflow-y-auto custom-scrollbar space-y-10">
           
           {/* Progress Section */}
           <div>
              <div className="flex justify-between items-end mb-4">
                 <div>
                    <h3 className="text-gray-900 font-black text-lg uppercase tracking-tight leading-none">Goal Progress</h3>
                    <p className="text-gray-400 text-xs mt-1 font-bold">Unlocks: {data.rewardTitle}</p>
                 </div>
                 <div className="text-right">
                    <span className="text-[10px] font-black text-[#2b5c3f] uppercase block mb-1">Target</span>
                    <span className="text-sm font-black text-gray-800 tracking-tight">{data.targetPoints} PTS</span>
                 </div>
              </div>

              {/* Progress Bar */}
              <div className="relative mt-2 h-6 w-full bg-gray-100 rounded-full overflow-hidden border border-gray-200/50 shadow-inner">
                <motion.div 
                   initial={{ width: 0 }}
                   animate={{ width: `${progressPercent}%` }}
                   transition={{ duration: 1.5, ease: "easeOut" }}
                   className="h-full bg-gradient-to-r from-green-600 via-[#2b5c3f] to-orange-500 relative"
                >
                   <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent"></div>
                   {/* Shine effect */}
                   <motion.div 
                     animate={{ x: ['-100%', '200%'] }}
                     transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                     className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent w-32 skew-x-[-30deg]"
                   />
                </motion.div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[10px] font-black text-gray-700 drop-shadow-sm">{Math.round(progressPercent)}% COMPLETE</span>
                </div>
              </div>

              {data.eligible ? (
                <div className="mt-4 bg-green-50 border border-green-200 p-3 rounded-2xl flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span className="text-xs font-bold text-green-700 uppercase tracking-tight">You are eligible to redeem your {data.rewardTitle}!</span>
                </div>
              ) : (
                <p className="text-[10px] text-gray-400 font-bold mt-3 text-center uppercase tracking-widest">
                  {data.targetPoints - data.currentPoints} Points more to unlock your reward
                </p>
              )}
           </div>

           {/* History Section */}
           <div>
              <h3 className="text-gray-900 font-extrabold text-sm uppercase tracking-widest mb-6 flex items-center gap-2">
                 <History className="w-4 h-4 text-[#2b5c3f]" /> Earnings History
              </h3>
              
              <div className="space-y-3">
                 {data.history && data.history.length > 0 ? (
                    data.history.map((item, idx) => (
                       <motion.div 
                         initial={{ opacity: 0, y: 10 }}
                         animate={{ opacity: 1, y: 0 }}
                         transition={{ delay: idx * 0.1 }}
                         key={idx} 
                         className="flex items-center justify-between p-4 bg-gray-50 border border-gray-100 rounded-2xl group hover:bg-white hover:shadow-md transition-all"
                       >
                          <div className="flex items-center gap-4">
                             <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-gray-100 text-[#2b5c3f]">
                                <Calendar className="w-5 h-5" />
                             </div>
                             <div>
                                <p className="text-xs font-black text-gray-900">{item.reason}</p>
                                <p className="text-[10px] font-bold text-gray-400 mt-0.5">{item.date}</p>
                             </div>
                          </div>
                          <div className="text-right">
                             <span className="text-sm font-black text-green-600">+{item.points}</span>
                             <span className="text-[8px] font-bold text-gray-400 block uppercase">points</span>
                          </div>
                       </motion.div>
                    ))
                 ) : (
                    <div className="text-center py-10 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-100">
                       <Gift className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                       <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">No transaction history yet</p>
                    </div>
                 )}
              </div>
           </div>
        </div>

        {/* Footer */}
        <div className="p-6 bg-gray-50 border-t border-gray-100 group">
           <button 
             className={`w-full font-black py-4 rounded-[1.5rem] shadow-xl flex items-center justify-center gap-3 active:scale-95 transition-all ${data.eligible ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-orange-100' : 'bg-gradient-to-r from-[#2b5c3f] to-[#1a3a28] text-white shadow-green-100'}`}
           >
              {data.eligible ? 'REDEEM NOW' : 'LEARN HOW TO EARN MORE'} 
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
           </button>
        </div>

      </motion.div>
    </div>
  );
}
