import React, { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function OAuthSuccess() {

  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { setUser } = useAuth();

  // 🔥 ADMIN EMAIL
  const ADMIN_EMAIL = "admin@mandesh.com";

  useEffect(() => {
    const token = params.get("token");

    if (token) {

      // 🔥 Save token
      localStorage.setItem("token", token);

      console.log("JWT Token:", token);

      // 🔥 Decode JWT
      const payload = JSON.parse(atob(token.split('.')[1]));
      const email = payload.sub;

      const name = email.split("@")[0];

      // 🔥 Admin check
      const isAdmin = email === ADMIN_EMAIL;

      // 🔥 Set user (ONLY ONCE)
      setUser({
        name: name,
        email: email,
        isAdmin: isAdmin,
        role: isAdmin ? "ADMIN" : "USER"
      });

      // 🔥 Redirect
      navigate("/");
      
    } else {
      navigate("/login");
    }

  }, []);

  return <h2>Logging you in... 🚀</h2>;
}