import React, { useState, useEffect } from 'react';
import { X, Mail, Phone, Lock, Eye, EyeOff, User, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from "react-router-dom";


import api from "../services/api";

export default function LoginModal() {
  const { isLoginOpen, setIsLoginOpen, setUser, login, register } = useAuth();
  const [view, setView] = useState('login'); // 'login' | 'register' | 'forgot-password' | 'verify-reset-otp' | 'reset-password'
  const [method, setMethod] = useState('mobile'); // 'mobile' | 'email'
  const [otpStep, setOtpStep] = useState('phone'); // 'phone' | 'otp'
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState(false);
  const navigate = useNavigate();
  
  // Debug API
  useEffect(() => {
    if (isLoginOpen) {
      console.log("LoginModal: api object:", api);
      console.log("LoginModal: api.forgotPassword type:", typeof api?.forgotPassword);
    }
  }, [isLoginOpen]);

  // Form States
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    otp: '',
    newPassword: ''
  });

  // OTP Timer logic
  const [timer, setTimer] = useState(0);
  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => setTimer(prev => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

 const handleGoogleLogin = () => {
  window.location.href = "http://localhost:8080/oauth2/authorization/google";
};

  if (!isLoginOpen) return null;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (loginError) setLoginError(false);
  };

  // get otp
const handleGetOtp = async (e) => {
  e.preventDefault();

  if (formData.phone.length !== 10) {
    alert("Enter valid 10 digit number");
    return;
  }

  try {
    const res = await api.sendOtp({
      phone: formData.phone
    });

    console.log("OTP Response:", res);

    // 🔥 show message from backend
    alert(res);   // "OTP sent successfully"

    setOtpStep("otp");
    setTimer(30);

  } catch (err) {
    console.log(err);
    alert("OTP Failed ❌");
  }
};
const handleVerifyOtp = async (e) => {
  e.preventDefault();

  if (formData.otp.length !== 4) {
    alert("Enter valid OTP");
    return;
  }

  try {
    const res = await api.verifyOtp({
      phone: formData.phone,
      otp: formData.otp
    });

    console.log("Verify OTP Response:", res);

    alert(res);

    // ✅ DIRECT LOGIN (NO API CALL)
    setUser({
      name: `User ${formData.phone.slice(-4)}`,
      phone: formData.phone,
      isAdmin: false,
      role: "User"
    });

    setIsLoginOpen(false);
    navigate("/");

    resetForm();

  } catch (err) {
    console.log(err);
    alert("OTP Verification Failed ❌");
  }
};



const handleEmailLogin = async (e) => {
  e.preventDefault();

  try {
    await login({
      email: formData.email,
      password: formData.password
    });

    // If login is successful, AuthContext will handle token storage and user state.
    // We only need to handle redirection here if it's an admin, though AuthContext handles most logic.
    const token = localStorage.getItem("token");
    if (token) {
      const payload = JSON.parse(atob(token.split('.')[1]));
      if (payload.role === "ROLE_ADMIN") {
        navigate("/admin");
      }
    }

    setIsLoginOpen(false);
    resetForm();
  } catch (err) {
    // Keep modal open and highlight forgot password
    setLoginError(true);
    // Alert is already shown by AuthContext
  }
};

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      alert("Please enter a valid name");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      alert("Please enter a valid email address");
      return;
    }

    if (formData.password.length < 6) {
      alert("Password must be at least 6 characters long");
      return;
    }

    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password
      });
      resetForm();
    } catch (err) {
      // Error handled by AuthContext
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    try {
      console.log("Calling api.forgotPassword with email:", formData.email);
      const res = await api.forgotPassword({ email: formData.email });
      alert(res || "OTP sent to your email!");
      setView('verify-reset-otp');
    } catch (err) {
      alert(err.message || "Failed to send reset email");
    }
  };

  const handleVerifyResetOtp = async (e) => {
    e.preventDefault();
    try {
      const res = await api.verifyResetOtp({ 
        email: formData.email, 
        otp: formData.otp 
      });
      if (res.includes("OTP verified")) {
        alert("OTP Verified Successfully!");
        setView('reset-password');
      } else {
        alert(res);
      }
    } catch (err) {
      alert(err.message || "OTP verification failed");
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    try {
      const res = await api.resetPassword({ 
        email: formData.email, 
        newPassword: formData.newPassword 
      });
      alert(res || "Password reset successfully! Please login.");
      resetForm();
    } catch (err) {
      alert(err.message || "Failed to reset password");
    }
  };

  const resetForm = () => {
    setFormData({ name: '', email: '', password: '', phone: '', otp: '', newPassword: '' });
    setOtpStep('phone');
    setView('login');
    setMethod('mobile');
    setLoginError(false);
  };

  const variants = {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 font-sans">
      {/* Background Overlay */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => setIsLoginOpen(false)}
      />

      {/* Modal Container */}
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden relative z-10"
      >
        
        {/* Header Section */}
        <div className="bg-[#f59e0b] px-6 py-6 flex flex-col items-center justify-center relative text-white overflow-hidden">
          <div className="absolute top-0 left-0 w-32 h-32 bg-white/10 rounded-full -translate-x-16 -translate-y-16" />
          <div className="absolute bottom-0 right-0 w-24 h-24 bg-black/10 rounded-full translate-x-12 translate-y-12" />
          
          <button 
            onClick={() => setIsLoginOpen(false)}
            className="absolute top-6 right-6 bg-black/10 hover:bg-black/20 p-2 rounded-full transition-colors z-20"
          >
            <X className="w-5 h-5 text-white" />
          </button>

          {(otpStep === 'otp' || view === 'forgot-password' || view === 'verify-reset-otp' || view === 'reset-password') && (
             <button 
                onClick={() => {
                  if (otpStep === 'otp' && view === 'login') {
                    setOtpStep('phone');
                  } else if (view === 'forgot-password') {
                    setView('login');
                  } else if (view === 'verify-reset-otp') {
                    setView('forgot-password');
                  } else if (view === 'reset-password') {
                    setView('verify-reset-otp');
                  }
                }}
                className="absolute top-6 left-6 bg-white/20 hover:bg-white/30 p-2 rounded-full transition-colors z-20"
             >
                <ArrowLeft className="w-5 h-5 text-white" />
             </button>
          )}
          
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 5 }}
            className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-[#f59e0b] font-extrabold text-4xl mb-4 shadow-xl border-4 border-white/20"
          >
            M
          </motion.div>
          <h2 className="text-3xl font-black tracking-tight drop-shadow-sm">Mandesh</h2>
          <p className="opacity-90 font-semibold text-sm mt-1 text-center px-4 tracking-wide uppercase">
             Freshness to your doorstep
          </p>
        </div>

        {/* Form Body */}
        <div className="px-8 py-6">
          <AnimatePresence mode="wait">
            {view === 'register' ? (
              <motion.div key="register" {...variants} className="space-y-4">
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-gray-900">Create Account</h3>
                  <p className="text-gray-500 text-sm mt-1">Start your fresh shopping journey</p>
                </div>
                
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-[#f59e0b] transition-colors" />
                    <input 
                      type="text" required name="name" placeholder="Full Name" value={formData.name} onChange={handleInputChange}
                      className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-2 border-gray-100 focus:border-[#f59e0b] focus:bg-white rounded-2xl outline-none transition-all font-medium"
                    />
                  </div>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-[#f59e0b] transition-colors" />
                    <input 
                      type="email" required name="email" placeholder="Email Address" value={formData.email} onChange={handleInputChange}
                      className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-2 border-gray-100 focus:border-[#f59e0b] focus:bg-white rounded-2xl outline-none transition-all font-medium"
                    />
                  </div>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-[#f59e0b] transition-colors" />
                    <input 
                      type={showPassword ? "text" : "password"} required name="password" placeholder="Password" value={formData.password} onChange={handleInputChange}
                      className="w-full pl-12 pr-12 py-3.5 bg-gray-50 border-2 border-gray-100 focus:border-[#f59e0b] focus:bg-white rounded-2xl outline-none transition-all font-medium"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  <button type="submit" className="w-full bg-[#2b5c3f] hover:bg-[#20452f] text-white font-bold py-4 rounded-2xl transition-all shadow-lg active:scale-[0.98] mt-2">
                    REGISTER NOW
                  </button>
                </form>
                <div className="text-center">
                  <span className="text-gray-500 text-sm">Already have an account? </span>
                  <button onClick={() => setView('login')} className="text-[#f59e0b] font-bold hover:underline">Login</button>
                </div>
              </motion.div>
            ) : view === 'forgot-password' ? (
              <motion.div key="forgot-password" {...variants} className="space-y-4">
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-gray-900">Forgot Password</h3>
                  <p className="text-gray-500 text-sm mt-1">Enter your email to receive a reset OTP</p>
                </div>
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-[#f59e0b] transition-colors" />
                    <input 
                      type="email" required name="email" placeholder="Email Address" value={formData.email} onChange={handleInputChange}
                      className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-2 border-gray-100 focus:border-[#f59e0b] focus:bg-white rounded-2xl outline-none transition-all font-medium"
                    />
                  </div>
                  <button type="submit" className="w-full bg-[#2b5c3f] hover:bg-[#20452f] text-white font-bold py-4 rounded-2xl transition-all shadow-lg active:scale-[0.98]">
                    SEND OTP
                  </button>
                </form>
              </motion.div>
            ) : view === 'verify-reset-otp' ? (
              <motion.div key="verify-reset-otp" {...variants} className="space-y-4">
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-gray-900">Verify OTP</h3>
                  <p className="text-gray-500 text-sm mt-1">Check your email {formData.email}</p>
                </div>
                <form onSubmit={handleVerifyResetOtp} className="space-y-4">
                  <div className="relative group">
                    <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-[#f59e0b] transition-colors" />
                    <input 
                      type="text" required name="otp" placeholder="Enter OTP" value={formData.otp} onChange={handleInputChange}
                      className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-2 border-gray-100 focus:border-[#f59e0b] focus:bg-white rounded-2xl outline-none transition-all font-medium text-center tracking-[10px] text-lg"
                    />
                  </div>
                  <button type="submit" className="w-full bg-[#2b5c3f] hover:bg-[#20452f] text-white font-bold py-4 rounded-2xl transition-all shadow-lg active:scale-[0.98]">
                    VERIFY OTP
                  </button>
                </form>
              </motion.div>
            ) : view === 'reset-password' ? (
              <motion.div key="reset-password" {...variants} className="space-y-4">
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-gray-900">New Password</h3>
                  <p className="text-gray-500 text-sm mt-1">Set a strong password for your account</p>
                </div>
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-[#f59e0b] transition-colors" />
                    <input 
                      type={showPassword ? "text" : "password"} required name="newPassword" placeholder="New Password" value={formData.newPassword} onChange={handleInputChange}
                      className="w-full pl-12 pr-12 py-3.5 bg-gray-50 border-2 border-gray-100 focus:border-[#f59e0b] focus:bg-white rounded-2xl outline-none transition-all font-medium"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  <button type="submit" className="w-full bg-[#2b5c3f] hover:bg-[#20452f] text-white font-bold py-4 rounded-2xl transition-all shadow-lg active:scale-[0.98]">
                    RESET PASSWORD
                  </button>
                </form>
              </motion.div>
            ) : (
              <motion.div key="login" {...variants} className="space-y-4">
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-gray-900">Welcome Back</h3>
                  <p className="text-gray-500 text-sm mt-1">
                    {method === 'mobile' ? "Enter your phone to get OTP" : "Login with your email"}
                  </p>
                </div>

                {method === 'mobile' ? (
                  <AnimatePresence mode="wait">
                    {otpStep === 'phone' ? (
                      <motion.form key="phone" {...variants} onSubmit={handleGetOtp} className="space-y-4">
                        <div className="relative flex items-center border-2 border-gray-100 focus-within:border-[#f59e0b] rounded-2xl overflow-hidden transition-all bg-gray-50 focus-within:bg-white">
                          <div className="px-4 py-4 bg-gray-100/50 border-r border-gray-100 text-gray-600 font-bold flex items-center gap-2">
                            <img src="https://flagcdn.com/w20/in.png" alt="IN" className="w-4 h-auto rounded-sm" />
                            <span className="text-sm">+91</span>
                          </div>
                          <input 
                            type="tel" required maxLength="10" name="phone" value={formData.phone}
                            onChange={(e) => setFormData(p => ({...p, phone: e.target.value.replace(/\D/g, '')}))}
                            placeholder="Mobile Number" 
                            className="w-full px-5 py-4 bg-transparent outline-none text-gray-900 font-bold tracking-[2px] placeholder:font-medium placeholder:tracking-normal"
                          />
                        </div>
                        <button type="submit" className="w-full bg-[#2b5c3f] hover:bg-[#20452f] text-white font-bold py-4 rounded-2xl transition-all shadow-lg active:scale-[0.98]">
                          GET OTP
                        </button>
                      </motion.form>
                    ) : (
                      <motion.form key="otp" {...variants} onSubmit={handleVerifyOtp} className="space-y-4">
                        <div className="text-center space-y-2 mb-2">
                           <div className="flex items-center justify-center gap-2 text-[#2b5c3f] font-bold">
                              <ShieldCheck className="w-4 h-4" />
                              <span className="text-xs uppercase tracking-widest">Verify Identity</span>
                           </div>
                           <p className="text-xs text-gray-400">Sent to +91 {formData.phone}</p>
                        </div>
                        <input 
                          type="text" required maxLength="4" name="otp" value={formData.otp}
                          onChange={(e) => setFormData(p => ({...p, otp: e.target.value.replace(/\D/g, '')}))}
                          placeholder="0 0 0 0" 
                          className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-100 focus:border-[#f59e0b] rounded-2xl outline-none text-center text-3xl font-black tracking-[20px] text-gray-800 placeholder:text-gray-200"
                        />
                        <div className="flex justify-between items-center px-1">
                           <span className="text-[11px] text-gray-400 font-medium italic">Didn't receive?</span>
                           {timer > 0 ? (
                             <span className="text-[11px] text-gray-500 font-bold">Resend in {timer}s</span>
                           ) : (
                             <button type="button" onClick={() => setTimer(30)} className="text-[11px] text-[#f59e0b] font-bold hover:underline">Resend OTP</button>
                           )}
                        </div>
                        <button type="submit" className="w-full bg-[#2b5c3f] hover:bg-[#20452f] text-white font-bold py-4 rounded-2xl transition-all shadow-lg active:scale-[0.98]">
                          VERIFY & LOGIN
                        </button>
                      </motion.form>
                    )}
                  </AnimatePresence>
                ) : (
                  <form onSubmit={handleEmailLogin} className="space-y-4">
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-[#f59e0b] transition-colors" />
                      <input 
                        type="email" required name="email" placeholder="Email Address" value={formData.email} onChange={handleInputChange}
                        className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-2 border-gray-100 focus:border-[#f59e0b] focus:bg-white rounded-2xl outline-none transition-all font-medium"
                      />
                    </div>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-[#f59e0b] transition-colors" />
                      <input 
                        type={showPassword ? "text" : "password"} required name="password" placeholder="Password" value={formData.password} onChange={handleInputChange}
                        className="w-full pl-12 pr-12 py-3.5 bg-gray-50 border-2 border-gray-100 focus:border-[#f59e0b] focus:bg-white rounded-2xl outline-none transition-all font-medium"
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                    <div className="text-right">
                       <button 
                        type="button" 
                        onClick={() => setView('forgot-password')}
                        className={`text-xs font-bold hover:underline transition-all duration-300 ${loginError ? 'text-red-500 scale-110 ring-2 ring-red-200 rounded px-2 py-1 bg-red-50' : 'text-[#f59e0b]'}`}
                       >
                        Forgot Password?
                       </button>
                    </div>
                    <button type="submit" className="w-full bg-[#2b5c3f] hover:bg-[#20452f] text-white font-bold py-4 rounded-2xl transition-all shadow-lg active:scale-[0.98]">
                      SECURE LOGIN
                    </button>
                  </form>
                )}

                <div className="relative py-2">
                   <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
                   <div className="relative flex justify-center text-xs uppercase tracking-widest font-bold text-gray-300">
                     <span className="px-4 bg-white">Or</span>
                   </div>
                </div>

                <div className="space-y-3">
                  <button 
                  onClick={handleGoogleLogin}
                    className="w-full border-2 border-gray-100 hover:border-gray-200 hover:bg-gray-50 text-gray-700 font-bold py-3.5 rounded-2xl flex items-center justify-center gap-3 transition-all text-sm active:scale-[0.98]"
                  >
                    <img src="https://cdn-icons-png.flaticon.com/512/300/300221.png" className="w-5 h-5" alt="Google" />
                    Continue with Google
                  </button>

                  <button 
                    onClick={() => {
                        setMethod(m => m === 'mobile' ? 'email' : 'mobile');
                        setOtpStep('phone');
                        setView('login');
                    }}
                    className="w-full text-gray-500 font-bold py-2 text-sm flex items-center justify-center gap-2 hover:text-[#f59e0b] transition-colors"
                  >
                    {method === 'mobile' ? <Mail className="w-4 h-4" /> : <Phone className="w-4 h-4" />}
                    {method === 'mobile' ? "Login with Email" : "Login with Mobile"}
                  </button>
                </div>

                <div className="text-center pt-2">
                  <span className="text-gray-500 text-sm">New to Mandesh? </span>
                  <button onClick={() => setView('register')} className="text-[#f59e0b] font-extrabold hover:underline">Create Account</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="text-center text-[10px] text-gray-400 mt-4 leading-relaxed max-w-xs mx-auto">
             By continuing, you agree to our <a href="#" className="underline">Terms</a> & <a href="#" className="underline">Privacy</a>. 
             Mandesh ensures your data security.
          </p>

        </div>
      </motion.div>
    </div>
  );
}
