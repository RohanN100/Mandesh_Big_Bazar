import React, { useState, useEffect } from 'react';
import { Phone, Mail, MessageSquare, Camera, Send, Bot, CheckCircle2, Upload, MessageCircle, ArrowRight, ShieldCheck, MapPin, Loader2, RefreshCcw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Contact() {
  const { user } = useAuth();
  const [selectedImage, setSelectedImage] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [showAddressPicker, setShowAddressPicker] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [showAddAddressForm, setShowAddAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    name: '',
    pincode: '',
    flat: '',
    building: '',
    area: '',
    number: ''
  });

  const [chatMessages, setChatMessages] = useState([
    { role: 'bot', text: 'Namaste! I am Mandesh AI. How can I assist you with your grocery needs today?' }
  ]);
  const [userInput, setUserInput] = useState('');

  useEffect(() => {
    if (user) {
      fetchAddresses();
    }
  }, [user]);

  const fetchAddresses = async () => {
    try {
      const data = await api.getUserAddresses();
      setAddresses(Array.isArray(data) ? data : []);
      if (data.length > 0) setSelectedAddressId(data[0].id);
    } catch (error) {
      console.error("Failed to fetch addresses", error);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setIsUploading(true);
    try {
      const savedAddress = await api.addAddressApi(newAddress);
      await fetchAddresses();
      setSelectedAddressId(savedAddress.id);
      setShowAddAddressForm(false);
      setNewAddress({ name: '', pincode: '', flat: '', building: '', area: '', number: '' });
      alert("Address saved successfully! ✅");
    } catch (error) {
      console.error("Add address error:", error);
      if (error.message.includes("401")) {
        alert("Session expired. Please log in again.");
        window.location.href = '/login';
      } else {
        alert("Failed to add address. Please check all fields.");
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result);
      };
      reader.readAsDataURL(file);
      setUploadSuccess(false);
    }
  };

  const handlePhotoOrderSubmit = async () => {
    if (!selectedAddressId) {
      alert("Please select a delivery address first.");
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', imageFile);
    formData.append('addressId', selectedAddressId);

    try {
      await api.uploadPhotoOrderApi(formData);
      setUploadSuccess(true);
      setSelectedImage(null);
      setImageFile(null);
      setShowAddressPicker(false);
      alert("Photo Order Submitted Successfully! ✅");
    } catch (error) {
      console.error("Photo upload failed", error);
      alert("Failed to submit photo order. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!userInput.trim()) return;

    const newMessages = [...chatMessages, { role: 'user', text: userInput }];
    setChatMessages(newMessages);
    setUserInput('');

    // Mock bot response
    setTimeout(() => {
      setChatMessages(prev => [...prev, { 
        role: 'bot', 
        text: 'I have noted your request! Our team will get back to you shortly regarding this.' 
      }]);
    }, 1000);
  };

  const handleSendToWhatsApp = () => {
    const message = encodeURIComponent("Hi Mandesh! I want to place an order based on my list photo. [List Image Attached]");
    window.open(`https://wa.me/917620608750?text=${message}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-white selection:bg-orange-200">
      {/* 1. HERO SECTION */}
      <section className="bg-[#2b5c3f] py-20 relative overflow-hidden">
         <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -mr-48 -mt-48"></div>
         <div className="max-w-7xl mx-auto px-4 relative z-10 text-center">
            <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter mb-6">
              Connect With <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400">Mandesh.</span>
            </h1>
            <p className="text-white/70 max-w-2xl mx-auto text-lg font-medium">
              Whether it's a quick order through a photo list or a query for our AI assistant, we're here to serve you 24/7.
            </p>
         </div>
      </section>

      {/* 2. CONTACT CHANNELS */}
      <section className="py-16 -mt-12 max-w-7xl mx-auto px-4">
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-green-100/50 border border-gray-100 flex items-center gap-6 group hover:border-[#2b5c3f]/20 transition-all">
               <div className="w-16 h-16 rounded-2xl bg-green-50 flex items-center justify-center text-[#2b5c3f] group-hover:bg-[#2b5c3f] group-hover:text-white transition-all">
                  <Phone className="w-8 h-8" />
               </div>
               <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Call Support</p>
                  <p className="text-xl font-black text-gray-900">+91 7620 608 750</p>
               </div>
            </div>
            
            <a href="mailto:support@mandesh.com" className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-green-100/50 border border-gray-100 flex items-center gap-6 group hover:border-[#2b5c3f]/20 transition-all">
               <div className="w-16 h-16 rounded-2xl bg-orange-50 flex items-center justify-center text-[#f59e0b] group-hover:bg-[#f59e0b] group-hover:text-white transition-all">
                  <Mail className="w-8 h-8" />
               </div>
               <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Email Inquiry</p>
                  <p className="text-xl font-black text-gray-900">care@mandesh.com</p>
               </div>
            </a>

            <div 
              onClick={() => window.open('https://wa.me/917620608750', '_blank')}
              className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-green-100/50 border border-gray-100 flex items-center gap-6 group hover:border-green-500/20 transition-all cursor-pointer">
               <div className="w-16 h-16 rounded-2xl bg-green-100 flex items-center justify-center text-green-600 group-hover:bg-green-600 group-hover:text-white transition-all">
                  <MessageCircle className="w-8 h-8" />
               </div>
               <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">WhatsApp Biz</p>
                  <p className="text-xl font-black text-gray-900">Open Chat</p>
               </div>
            </div>
         </div>
      </section>

      {/* 3. CORE FEATURES: CAMERA ORDER & AI CHAT */}
      <section className="py-20 max-w-7xl mx-auto px-4">
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            
            {/* ORDER VIA LIST PHOTO */}
            <div className="bg-gray-50 rounded-[3rem] p-10 md:p-12 border border-gray-100 relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-32 h-32 bg-[#2b5c3f]/5 rounded-full blur-3xl"></div>
               <div className="flex items-center gap-4 mb-10">
                  <div className="w-12 h-12 bg-[#2b5c3f] text-white rounded-2xl flex items-center justify-center shadow-lg">
                     <Camera className="w-6 h-6" />
                  </div>
                  <div>
                     <h3 className="text-2xl font-black text-gray-900 tracking-tight">Order via List Photo</h3>
                     <p className="text-xs font-bold text-[#2b5c3f] uppercase tracking-widest">Fast Track Ordering</p>
                  </div>
               </div>

               <div className="bg-white rounded-[2rem] border-2 border-dashed border-gray-200 p-8 text-center min-h-[400px] flex flex-col items-center justify-center relative">
                  {!user ? (
                    <div className="space-y-6">
                       <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 mx-auto">
                          <ShieldCheck className="w-10 h-10" />
                       </div>
                       <p className="text-gray-900 font-black text-lg">Login Required</p>
                       <p className="text-gray-400 text-sm font-medium max-w-[250px] mx-auto">Please log in to place an order using your handwritten list.</p>
                       <button onClick={() => window.location.href='/login'} className="bg-[#2b5c3f] text-white px-8 py-3 rounded-xl font-bold">Log In Now</button>
                    </div>
                  ) : uploadSuccess ? (
                    <>
                      <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center text-green-500 mb-6 mx-auto">
                         <CheckCircle2 className="w-10 h-10" />
                      </div>
                      <p className="text-gray-900 font-black text-lg mb-2">Order Sent Successfully!</p>
                      <p className="text-gray-400 text-sm font-medium mb-8 max-w-[250px] mx-auto">Our admin will review your list and contact you soon.</p>
                      <button onClick={() => {setUploadSuccess(false); setSelectedAddressId('');}} className="text-[#2b5c3f] font-bold underline text-sm">Upload another list</button>
                    </>
                  ) : showAddAddressForm ? (
                    <form onSubmit={handleAddAddress} className="w-full space-y-4 text-left animate-fade-in">
                       <div className="flex items-center justify-between mb-4">
                          <h4 className="text-sm font-black text-gray-900 uppercase tracking-widest">Add Delivery Address</h4>
                          <button type="button" onClick={() => setShowAddAddressForm(false)} className="text-[10px] font-bold text-gray-400 uppercase">Cancel</button>
                       </div>
                       
                       <div className="space-y-3">
                          <div className="group">
                             <label className="text-[8px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Full Name</label>
                             <input 
                                required
                                placeholder="e.g. Rahul Sharma" 
                                className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl p-3 text-xs font-bold focus:bg-white focus:border-[#2b5c3f]/20 transition-all outline-none"
                                value={newAddress.name}
                                onChange={e => setNewAddress({...newAddress, name: e.target.value})}
                             />
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                             <div className="group">
                                <label className="text-[8px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Flat / Shop No.</label>
                                <input 
                                   required
                                   placeholder="e.g. 102" 
                                   className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl p-3 text-xs font-bold focus:bg-white focus:border-[#2b5c3f]/20 transition-all outline-none"
                                   value={newAddress.flat}
                                   onChange={e => setNewAddress({...newAddress, flat: e.target.value})}
                                />
                             </div>
                             <div className="group">
                                <label className="text-[8px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Building Name</label>
                                <input 
                                   required
                                   placeholder="e.g. Sunshine Heights" 
                                   className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl p-3 text-xs font-bold focus:bg-white focus:border-[#2b5c3f]/20 transition-all outline-none"
                                   value={newAddress.building}
                                   onChange={e => setNewAddress({...newAddress, building: e.target.value})}
                                />
                             </div>
                          </div>

                          <div className="group">
                             <label className="text-[8px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Area / Landmark</label>
                             <input 
                                required
                                placeholder="e.g. Near Station Road" 
                                className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl p-3 text-xs font-bold focus:bg-white focus:border-[#2b5c3f]/20 transition-all outline-none"
                                value={newAddress.area}
                                onChange={e => setNewAddress({...newAddress, area: e.target.value})}
                             />
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                             <div className="group">
                                <label className="text-[8px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Contact Number</label>
                                <input 
                                   required
                                   placeholder="10-digit mobile" 
                                   className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl p-3 text-xs font-bold focus:bg-white focus:border-[#2b5c3f]/20 transition-all outline-none"
                                   value={newAddress.number}
                                   onChange={e => setNewAddress({...newAddress, number: e.target.value})}
                                />
                             </div>
                             <div className="group">
                                <label className="text-[8px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Pincode</label>
                                <input 
                                   required
                                   placeholder="e.g. 401303" 
                                   className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl p-3 text-xs font-bold focus:bg-white focus:border-[#2b5c3f]/20 transition-all outline-none"
                                   value={newAddress.pincode}
                                   onChange={e => setNewAddress({...newAddress, pincode: e.target.value})}
                                />
                             </div>
                          </div>
                       </div>

                       <button type="submit" disabled={isUploading} className="w-full bg-[#2b5c3f] text-white py-4 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg flex items-center justify-center gap-2 mt-4 hover:shadow-green-100 transition-all active:scale-95">
                          {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Save & Use This Address <ArrowRight className="w-4 h-4" /></>}
                       </button>
                    </form>
                  ) : !selectedAddressId ? (
                    <div className="w-full space-y-6">
                       <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center text-[#f59e0b] mx-auto mb-4">
                          <MapPin className="w-8 h-8" />
                       </div>
                       <div className="flex items-center justify-between">
                          <h4 className="text-lg font-black text-gray-900">Step 1: Select Address</h4>
                          <button onClick={() => setShowAddAddressForm(true)} className="text-[10px] font-black text-[#2b5c3f] uppercase tracking-widest flex items-center gap-1">
                             <Upload className="w-3 h-3" /> Add New
                          </button>
                       </div>
                       <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar text-left">
                          {addresses.map(addr => (
                            <div 
                              key={addr.id}
                              onClick={() => setSelectedAddressId(addr.id)}
                              className="p-4 rounded-2xl border-2 border-gray-100 bg-white hover:border-[#2b5c3f]/30 transition-all cursor-pointer flex items-start gap-3"
                            >
                               <MapPin className="w-4 h-4 mt-1 text-gray-300" />
                               <div>
                                  <p className="text-xs font-black text-gray-900">{addr.name}</p>
                                  <p className="text-[10px] font-medium text-gray-500 leading-tight mt-0.5">
                                    {addr.flat}, {addr.building}, {addr.area} - {addr.pincode}
                                  </p>
                               </div>
                            </div>
                          ))}
                          {addresses.length === 0 && (
                             <div className="text-center py-6 bg-red-50 rounded-3xl">
                                <p className="text-xs text-red-500 font-bold mb-4">No addresses found.</p>
                                <button onClick={() => setShowAddAddressForm(true)} className="bg-red-500 text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest">Add Address Now</button>
                             </div>
                          )}
                       </div>
                    </div>
                  ) : (
                    <div className="w-full space-y-6 animate-scale-in">
                       <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center text-[#2b5c3f] mx-auto mb-4">
                          <CheckCircle2 className="w-8 h-8" />
                       </div>
                       <h4 className="text-lg font-black text-gray-900">Step 2: Upload your List</h4>
                       
                       <div className="bg-gray-50 p-4 rounded-2xl flex items-center gap-3 border border-gray-100">
                          <MapPin className="w-4 h-4 text-[#2b5c3f]" />
                          <div className="text-left">
                             <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Delivering to</p>
                             <p className="text-[10px] font-bold text-gray-700 truncate">
                                {(() => {
                                   const a = addresses.find(addr => addr.id === selectedAddressId);
                                   return a ? `${a.flat}, ${a.building}, ${a.area}` : 'Loading...';
                                })()}
                             </p>
                          </div>
                          <button onClick={() => setSelectedAddressId('')} className="ml-auto text-[8px] font-black text-[#2b5c3f] uppercase underline">Change</button>
                       </div>

                       <label className={`cursor-pointer w-full py-10 rounded-[2rem] border-2 border-dashed transition-all flex flex-col items-center justify-center gap-4 ${
                         isUploading ? 'border-gray-200 bg-gray-50' : 'border-[#2b5c3f]/20 bg-green-50/30 hover:bg-green-50'
                       }`}>
                          {isUploading ? (
                            <Loader2 className="w-10 h-10 text-[#2b5c3f] animate-spin" />
                          ) : (
                            <>
                              <Camera className="w-10 h-10 text-[#2b5c3f]" />
                              <p className="text-xs font-black text-[#2b5c3f] uppercase tracking-widest">TAP TO TAKE PHOTO OR UPLOAD</p>
                            </>
                          )}
                          <input 
                             type="file" 
                             accept="image/*" 
                             capture="environment" 
                             className="hidden" 
                             disabled={isUploading}
                             onChange={async (e) => {
                               const file = e.target.files[0];
                               if (file) {
                                 const formData = new FormData();
                                 formData.append('file', file);
                                 formData.append('addressId', selectedAddressId);
                                 setIsUploading(true);
                                 try {
                                   await api.uploadPhotoOrderApi(formData);
                                   setUploadSuccess(true);
                                   alert("List Order Placed Successfully! ✅");
                                 } catch (error) {
                                   alert("Upload failed. Please try again.");
                                 } finally {
                                   setIsUploading(false);
                                 }
                               }
                             }}
                          />
                       </label>
                    </div>
                  )}
               </div>
            </div>

            {/* AI CHATBOT INTERFACE */}
            <div className="bg-white rounded-[3rem] p-10 md:p-12 border border-gray-100 shadow-2xl shadow-gray-100 flex flex-col h-[650px]">
               <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 bg-[#2b5c3f] text-white rounded-2xl flex items-center justify-center shadow-lg relative">
                        <Bot className="w-6 h-6" />
                        <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></span>
                     </div>
                     <div>
                        <h3 className="text-xl font-black text-gray-900 tracking-tight">Mandesh AI Assistant</h3>
                        <p className="text-[10px] font-bold text-green-500 uppercase tracking-widest">Online & Ready</p>
                     </div>
                  </div>
                  <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                     <ShieldCheck className="w-5 h-5" />
                  </div>
               </div>

               {/* Chat History */}
               <div className="flex-1 overflow-y-auto space-y-4 px-2 mb-6 scrollbar-hide">
                  {chatMessages.map((msg, idx) => (
                     <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-4 rounded-3xl text-sm font-medium ${
                           msg.role === 'user' ? 'bg-[#2b5c3f] text-white rounded-tr-none' : 'bg-gray-100 text-gray-800 rounded-tl-none'
                        }`}>
                           {msg.text}
                        </div>
                     </div>
                  ))}
               </div>

               {/* Input Area */}
               <form onSubmit={handleSendMessage} className="relative">
                  <input 
                    type="text" 
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder="Ask about delivery, products, or points..." 
                    className="w-full bg-gray-50 border-none rounded-2xl py-4 pl-6 pr-14 text-sm font-medium focus:ring-2 focus:ring-[#2b5c3f] transition-all"
                  />
                  <button 
                    type="submit"
                    className="absolute right-2 top-2 w-10 h-10 bg-[#2b5c3f] text-white rounded-xl flex items-center justify-center shadow-lg hover:bg-[#1a3a28] transition-all"
                  >
                     <Send className="w-4 h-4" />
                  </button>
               </form>
            </div>

         </div>
      </section>

      {/* 4. FOOTER QUOTE */}
      <section className="py-20 text-center max-w-2xl mx-auto px-4">
         <div className="inline-block p-4 bg-orange-50 rounded-full mb-8">
            <MessageSquare className="w-8 h-8 text-[#f59e0b]" />
         </div>
         <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-4">"Service Beyond Groceries"</h2>
         <p className="text-gray-500 font-medium leading-relaxed">
            At Mandesh, we combine the warmth of traditional Kirana stores with the efficiency of modern AI and rapid delivery logistics.
         </p>
      </section>
    </div>
  );
}
