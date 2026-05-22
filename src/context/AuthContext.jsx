import React, { createContext, useContext, useState } from 'react';
import api from "../services/api";
import { useEffect } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {

  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [isRewardsOpen, setIsRewardsOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [rewardPoints, setRewardPoints] = useState(240);
  const [rewardData, setRewardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [orders, setOrders] = useState([]);

  const fetchRewards = async () => {
    if (!user) return;
    try {
      const data = await api.getRewardsApi();
      setRewardData(data);
      if (data.currentPoints !== undefined) {
        setRewardPoints(data.currentPoints);
      }
    } catch (err) {
      console.error("Failed to fetch rewards:", err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchRewards();
    }
  }, [user]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const email = payload.sub;
        const role = payload.role;
        const isAdmin = role === "ROLE_ADMIN";
        setUser({ email, name: email.split("@")[0], role, isAdmin });
      } catch (err) {
        localStorage.removeItem("token");
      }
    }
    setIsLoading(false);
  }, []);

  // 🔥 ADMIN EMAIL
  const ADMIN_EMAIL = "admin@mandesh.com";

  // ✅ LOGIN (NO NAVIGATION HERE)
 const login = async (data) => {
  try {
    const token = await api.login(data);

    localStorage.setItem("token", token);

    const payload = JSON.parse(atob(token.split('.')[1]));

    const email = payload.sub;   // ✅ FIX
    const role = payload.role;

    const isAdmin = role === "ROLE_ADMIN";

    setUser({
      email: email,
      name: email.split("@")[0],
      role: role,
      isAdmin: isAdmin
    });

    setIsLoginOpen(false);

  } catch (err) {
    console.log(err);
    alert("Login Failed ❌");
    throw err; // Rethrow to allow caller to handle failure
  }
};

  // ✅ REGISTER
  const register = async (formData) => {
    try {
      await api.register({
        name: formData.name,
        email: formData.email,
        password: formData.password
      });

      alert("Registration Successful ✅");

      // Auto login to fetch and store the token
      await login({
        email: formData.email,
        password: formData.password
      });

    } catch (err) {
      console.log(err);
      alert("Registration Failed ❌");
      throw err; // Rethrow
    }
  };


  // ✅ LOGOUT
  const logout = () => {
    setUser(null);
    setIsRewardsOpen(false);
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders(prev => prev.map(order =>
      order.id === orderId ? { ...order, status: newStatus } : order
    ));
  };

  const addRewardPoints = (points) => {
    setRewardPoints(prev => prev + points);
  };

  const addOrder = (order) => {
    setOrders(prev => [order, ...prev]);
  };

  return (
    <AuthContext.Provider value={{
      isLoginOpen, setIsLoginOpen,
      isCheckoutModalOpen, setIsCheckoutModalOpen,
      isRewardsOpen, setIsRewardsOpen,
      isLogoutConfirmOpen, setIsLogoutConfirmOpen,
      user, setUser,
      isLoading,
      login, logout, register,
      rewardPoints, addRewardPoints,
      rewardData, fetchRewards,
      orders, addOrder, updateOrderStatus
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}