const BASE_URL = 'http://localhost:8080/api'; // Replace with your actual backend URL
const useMockApi = false; // Set to false to use real backend endpoints

const getMockCategories = () => JSON.parse(localStorage.getItem('admin_categories')) || [
  { id: 'fruits-vegetables', name: 'Fruits & Vegetables', count: 10, image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6fac6?auto=format&fit=crop&w=100', active: true },
  { id: 'grocery-kirana', name: 'Grocery & Kirana', count: 12, image: 'https://images.unsplash.com/photo-1595082570889-7cfdb22f98e6?auto=format&fit=crop&w=100', active: true }
];

const handleResponse = async (res) => {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Error: ${res.status}`);
  }

  const contentType = res.headers.get("content-type");

  if (contentType && contentType.includes("application/json")) {
    return res.json();
  } else {
    return res.text();
  }
};

const getCleanToken = () => {
  let token = localStorage.getItem("token");
  if (!token) return null;
  
  // Remove potential quotes if stored as a JSON string
  if (token.startsWith('"') && token.endsWith('"')) {
    token = token.slice(1, -1);
  }
  
  return token.trim();
};

const getAuthHeaders = (extraHeaders = {}) => {
  const token = getCleanToken();
  
  const headers = {
    "Content-Type": "application/json",
    ...extraHeaders
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
    // console.log("DEBUG: Auth Header set:", headers["Authorization"].substring(0, 20) + "...");
  } else {
    console.warn("DEBUG: No token found in localStorage for Auth Header!");
  }

  return headers;
};

const api = {
  // Products
  getProducts: async () => {
    if (useMockApi) return JSON.parse(localStorage.getItem('admin_products')) || [];
    try {
      const token = localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json"
      };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
      const res = await fetch(`${BASE_URL}/products`, { headers });
      
      if (!res.ok) {
        console.error(`Fetch products failed: ${res.status}`);
        return [];
      }
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error("Failed to fetch products:", error);
      return [];
    }
  },
  saveProducts: (products) => {
    localStorage.setItem('admin_products', JSON.stringify(products));
  },
  addProduct: async (productData) => {
    const token = localStorage.getItem("token");
    const res = await fetch(`${BASE_URL}/admin/add/product`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(productData)
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Add product failed: ${res.status} - ${text}`);
    }

    return res.json();
  },

  getAdminProducts: async () => {
    const token = localStorage.getItem("token");
    const res = await fetch(`${BASE_URL}/admin/products`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    if (!res.ok) throw new Error("Failed to fetch admin products");
    return res.json();
  },

  updateProduct: async (id, productData) => {
    const token = localStorage.getItem("token");
    const res = await fetch(`${BASE_URL}/admin/update/product/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(productData)
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Update product failed: ${res.status} - ${text}`);
    }

    return res.json();
  },

  updateProductStatus: async (id, status) => {
    const token = localStorage.getItem("token");
    const url = status
      ? `${BASE_URL}/admin/activate/product/${id}`
      : `${BASE_URL}/admin/deactivate/product/${id}`;

    const res = await fetch(url, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Product status update failed: ${res.status} - ${text}`);
    }

    return res.text(); // Backend returns plain text message
  },

  getActiveProducts: async (page = 0, size = 8) => {
    try {
      const res = await fetch(`${BASE_URL}/user/products?page=${page}&size=${size}`);
      
      if (!res.ok) {
        console.error(`Fetch active products failed: ${res.status}`);
        return [];
      }
      const data = await res.json();
      // Handle both plain array and Spring Boot Page object
      const arr = Array.isArray(data) ? data : (data.content || []);
      return arr.map(p => ({
        ...p,
        image: p.imageUrl || p.image,
        brand: p.brand || 'General',
        unit: p.unit || 'Unit'
      }));
    } catch (error) {
      console.error("Failed to fetch active products:", error);
      return [];
    }
  },

  getProductsByCategory: async (categoryId, filters = {}) => {
    try {
      const { sortBy, sortDir, minPrice, maxPrice, page = 0, size = 12 } = filters;
      let url = `${BASE_URL}/user/products?categoryId=${categoryId}`;
      
      if (sortBy && sortBy !== 'null') url += `&sortBy=${sortBy}`;
      if (sortDir && sortDir !== 'null') url += `&sortDir=${sortDir}`;
      if (minPrice !== undefined && minPrice !== null && minPrice !== '') url += `&minPrice=${minPrice}`;
      if (maxPrice !== undefined && maxPrice !== null && maxPrice !== '') url += `&maxPrice=${maxPrice}`;
      if (page !== undefined) url += `&page=${page}`;
      if (size !== undefined) url += `&size=${size}`;

      const res = await fetch(url);
      
      if (!res.ok) {
        console.error(`Fetch category products failed: ${res.status}`);
        return [];
      }
      const data = await res.json();
      const arr = Array.isArray(data) ? data : (data.content || []);
      return arr.map(p => ({
        ...p,
        image: p.imageUrl || p.image,
        brand: p.brand || 'General',
        unit: p.unit || 'Unit'
      }));
    } catch (error) {
      console.error("Failed to fetch products for category:", error);
      return [];
    }
  },

  addToCartApi: async (data) => {
    try {
      const token = localStorage.getItem("token")?.trim();
      const headers = { "Content-Type": "application/json" };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      } else {
        console.warn("API: No token found for addToCartApi");
      }

      const res = await fetch(`${BASE_URL}/user/cart/add`, {
        method: "POST",
        headers,
        body: JSON.stringify(data)
      });
      if (!res.ok) {
        console.error(`Failed to add to cart: ${res.status}`);
      }
      return await res.text();
    } catch (error) {
      console.error("Add to cart API error:", error);
      throw error;
    }
  },

  updateCartApi: async (data) => {
    try {
      const token = localStorage.getItem("token")?.trim();
      const headers = { "Content-Type": "application/json" };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      } else {
        console.warn("API: No token found for updateCartApi");
      }

      const res = await fetch(`${BASE_URL}/user/cart/update`, {
        method: "PUT",
        headers,
        body: JSON.stringify(data)
      });
      if (!res.ok) {
        console.error(`Failed to update cart: ${res.status}`);
      }
      return await res.text();
    } catch (error) {
      console.error("Update cart API error:", error);
      throw error;
    }
  },

  getUserAddresses: async () => {
    try {
      const token = getCleanToken();
      const headers = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;
      
      const res = await fetch(`${BASE_URL}/user/address/get`, {
        method: "GET",
        headers
      });
      return handleResponse(res);
    } catch (error) {
      console.error("Get user addresses API error:", error);
      throw error;
    }
  },

  addAddressApi: async (data) => {
    try {
      const res = await fetch(`${BASE_URL}/user/address/add`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
      });
      
      return handleResponse(res);
    } catch (error) {
      console.error("Add address API error:", error);
      throw error;
    }
  },

  placeOrderApi: async (data) => {
    try {
      const res = await fetch(`${BASE_URL}/user/orders/place`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: data ? JSON.stringify(data) : undefined
      });
      
      return handleResponse(res);
    } catch (error) {
      console.error("Place order API error:", error);
      throw error;
    }
  },

  getProductById: async (productId) => {
    try {
      const res = await fetch(`${BASE_URL}/product/${productId}`);
      if (!res.ok) {
        console.error(`Fetch product failed: ${res.status}`);
        return null;
      }
      const data = await res.json();
      return {
        ...data,
        image: data.imageUrl || data.image,
        brand: data.brand || 'General',
        unit: data.unit || 'Unit'
      };
    } catch (error) {
      console.error("Failed to fetch product by ID:", error);
      return null;
    }
  },

  // Categories
  getCategories: async () => {
    if (useMockApi) return getMockCategories();

    try {
      const token = localStorage.getItem("token");
      const headers = {};
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      let res = await fetch(`${BASE_URL}/user/list/categories`, { headers });

      // If it fails with 401 and we had a token, try one more time WITHOUT the token (public request)
      if (res.status === 401 && token) {
        console.warn("Home Categories: 401 with token. Retrying WITHOUT token...");
        res = await fetch(`${BASE_URL}/user/list/categories`);
      }

      if (!res.ok) {
        const text = await res.text();
        console.error(`Home Categories: Fetch failed (${res.status}):`, text);
        throw new Error(`Fetch failed: ${res.status} - ${text}`);
      }

      const data = await res.json();
      return data.map(cat => ({
        id: cat.id,
        name: cat.name,
        description: cat.description,
        image: cat.imageUrl,
        active: cat.isActive ?? true
      }));
    } catch (error) {
      console.error('getCategories error:', error);
      if (useMockApi) return getMockCategories();
      throw error;
    }
  },
  getAdminCategories: async () => {
    if (useMockApi) return getMockCategories();

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No admin token found");

      const res = await fetch(`${BASE_URL}/admin/list/categories`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!res.ok) {
        const text = await res.text();
        console.error(`Admin Categories: Fetch failed (${res.status}):`, text);
        throw new Error(`Admin fetch failed: ${res.status} - ${text}`);
      }
      const data = await res.json();

      return data.map(cat => ({
        id: cat.id,
        name: cat.name,
        description: cat.description,
        image: cat.imageUrl,
        active: cat.isActive ?? true
      }));
    } catch (error) {
      console.error('getAdminCategories error:', error);
      if (useMockApi) return getMockCategories();
      throw error;
    }
  },
  addCategory: async (category) => {
    if (useMockApi) {
      const cats = await api.getCategories();
      const newCat = {
        ...category,
        id: `cat-${Date.now()}`,
        count: 0,
        status: category.status || 'Active'
      };
      localStorage.setItem('admin_categories', JSON.stringify([...cats, newCat]));
      return newCat;
    }

    const token = localStorage.getItem("token");

    const formData = new FormData();

    formData.append("name", category.name);
    formData.append("description", category.description);

    // 🔥 IMPORTANT FIX
    if (category.image && category.image.trim() !== "") {
      formData.append("imageUrl", category.image);
    }

    const res = await fetch(`${BASE_URL}/admin/add/categories`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`   // ❗ Content-Type mat daalna
      },
      body: formData
    });

    return handleResponse(res);
  },
  deleteCategory: async (id) => {
    if (useMockApi) {
      const cats = await api.getCategories();
      const updated = cats.filter(c => (c.id || c._id) !== id);
      localStorage.setItem('admin_categories', JSON.stringify(updated));
      return { success: true };
    }

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${BASE_URL}/categories/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error(`Delete category failed: ${res.status}`);
      return { success: true };
    } catch (error) {
      console.error('Category delete failed, removing locally:', error);
      const cats = await api.getCategories();
      const updated = cats.filter(c => (c.id || c._id) !== id);
      localStorage.setItem('admin_categories', JSON.stringify(updated));
      return { success: true };
    }
  },
  updateCategoryStatus: async (id, status) => {
    const token = localStorage.getItem("token");

    const url = status
      ? `${BASE_URL}/admin/active/category/${id}`
      : `${BASE_URL}/admin/inactive/category/${id}`;

    const res = await fetch(url, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!res.ok) throw new Error("Status update failed");

    return res.text();
  },

  // Users
  getUsers: async () => {
    if (useMockApi) return JSON.parse(localStorage.getItem('admin_users')) || [
      { id: 1, name: 'Rohan Gore', email: 'rohan@example.com', status: 'Active', role: 'Main Admin', points: 450, activity: 'Logged in 2h ago' },
      { id: 2, name: 'Aniket Solanke', email: 'aniket@example.com', status: 'Active', role: 'User', points: 120, activity: 'Ordered #ORD-123457' },
      { id: 3, name: 'Jane Smith', email: 'jane@example.com', status: 'Blocked', role: 'User', points: 0, activity: 'Blocked on 24 Oct' }
    ];
    const res = await fetch(`${BASE_URL}/users`);
    return res.json();
  },
  addUser: async (user) => {
    if (useMockApi) {
      const users = await api.getUsers();
      const newUser = { ...user, id: Date.now(), status: 'Active', points: 0, activity: 'Signed up via Admin' };
      const updated = [newUser, ...users];
      localStorage.setItem('admin_users', JSON.stringify(updated));
      return newUser;
    }
    const res = await fetch(`${BASE_URL}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user)
    });
    return res.json();
  },
  updateUser: async (userId, data) => {
    if (useMockApi) {
      const users = await api.getUsers();
      const updated = users.map(u => u.id === userId ? { ...u, ...data } : u);
      localStorage.setItem('admin_users', JSON.stringify(updated));
      return updated.find(u => u.id === userId);
    }
    const res = await fetch(`${BASE_URL}/users/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Analytics
  getAnalytics: async () => {
    const token = localStorage.getItem("token");

    const res = await fetch(`${BASE_URL}/analytics`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!res.ok) throw new Error("Unauthorized");

    return res.json();
  },

  getCategoryRevenue: async () => {
    const token = localStorage.getItem("token");
    const res = await fetch(`${BASE_URL}/admin/analytics/category-revenue`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    if (!res.ok) throw new Error("Failed to fetch category revenue");
    return res.json();
  },

  getTotalRevenueApi: async () => {
    const token = localStorage.getItem("token");
    const res = await fetch(`${BASE_URL}/admin/analytics/total-revenue`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) throw new Error("Failed to fetch total revenue");
    return res.text(); // Backend returns plain number text
  },

  getPaidRevenueApi: async () => {
    const token = localStorage.getItem("token");
    const res = await fetch(`${BASE_URL}/admin/analytics/paid-revenue`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) throw new Error("Failed to fetch paid revenue");
    return res.text(); // Backend returns plain number text
  },

  getTopProductsApi: async () => {
    const token = localStorage.getItem("token");
    const res = await fetch(`${BASE_URL}/admin/analytics/top-products`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) throw new Error("Failed to fetch top products");
    return res.json();
  },

  getRevenueConversionApi: async () => {
    const token = localStorage.getItem("token");
    const res = await fetch(`${BASE_URL}/admin/orders/revenue-conversion`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) throw new Error("Failed to fetch revenue conversion");
    return res.json();
  },

  // Auth APIs
  login: async (data) => {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data)
    });

    if (!res.ok) throw new Error("Login failed");
    return res.text()
  },

  register: async (data) => {
    const res = await fetch(`${BASE_URL}/auth/register/email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data)
    });

    if (!res.ok) throw new Error("Registration failed");
    return res.text()
  },

  sendOtp: async (data) => {
    const res = await fetch(`${BASE_URL}/auth/send-otp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data)
    });

    if (!res.ok) throw new Error("OTP failed");

    // 🔥 CHANGE HERE
    return res.text();   // instead of res.json()
  },
  verifyOtp: async (data) => {
    const res = await fetch(`${BASE_URL}/auth/verify-otp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data)
    });

    if (!res.ok) throw new Error("OTP verification failed");

    // 🔥 अगर backend text भेज रहा है:
    return res.text();

    // 👉 अगर JSON भेजता है तो ये use करना:
    // return res.json();
  },

  forgotPassword: async (data) => {
    const res = await fetch(`${BASE_URL}/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || "Failed to send forgot password email");
    }
    return res.text();
  },

  verifyResetOtp: async (data) => {
    const res = await fetch(`${BASE_URL}/auth/verify-emailreset-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || "OTP verification failed");
    }
    return res.text();
  },

  resetPassword: async (data) => {
    const res = await fetch(`${BASE_URL}/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || "Password reset failed");
    }
    return res.text();
  },

  getAllUsers: async () => {
    const token = localStorage.getItem("token");

    const res = await fetch(`${BASE_URL}/admin/users/full`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!res.ok) throw new Error("Failed to fetch users");

    return res.json();
  },
  blockUser: async (id) => {
    const token = localStorage.getItem("token");

    const res = await fetch(`${BASE_URL}/admin/users/${id}/block`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!res.ok) throw new Error("Block failed");

    return res.text(); // 🔥 IMPORTANT (text response)
  },

  unblockUser: async (id) => {
    const token = localStorage.getItem("token");

    const res = await fetch(`${BASE_URL}/admin/users/${id}/unblock`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!res.ok) throw new Error("Unblock failed");

    return res.text(); // 🔥 IMPORTANT
  },
  updateUserStatus: async (id, data) => {
    const token = localStorage.getItem("token");

    const res = await fetch(`${BASE_URL}/admin/users/${id}/status`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });

    if (!res.ok) throw new Error("Status update failed");

    return res.text(); // अगर JSON हो तो json()
  },
  updateUserRole: async (id, role) => {
    const token = localStorage.getItem("token");

    const res = await fetch(`${BASE_URL}/admin/users/${id}/role`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(role) // "ADMIN" or "USER"
    });

    if (!res.ok) throw new Error("Role update failed");

    return res.text(); // अगर backend text दे रहा है
  },

  updateUserPoints: async (id, points) => {
    const token = localStorage.getItem("token");

    const res = await fetch(`${BASE_URL}/admin/users/update-points`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        userId: id,
        points: points
      })
    });

    if (!res.ok) throw new Error("Points update failed");

    return res.json(); // अगर backend updated user दे रहा है
  },
  updateUserPoints: async (id, points) => {
    const token = localStorage.getItem("token");

    const res = await fetch(
      `${BASE_URL}/admin/users/update/${id}/points?points=${points}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (!res.ok) throw new Error("Points update failed");

    return res.json(); // अगर backend updated user दे रहा है
  },
  makeAdmin: async (userId) => {
    const token = localStorage.getItem("token");

    const res = await fetch(
      `${BASE_URL}/admin/make-admin/${userId}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (!res.ok) throw new Error("Failed to make admin");

    return res.text(); // usually message आता है
  },

  removeAdmin: async (userId) => {
    const token = localStorage.getItem("token");

    const res = await fetch(
      `${BASE_URL}/admin/remove-admin/${userId}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (!res.ok) throw new Error("Failed to remove admin");

    return res.text();
  },

  createOnlineOrderApi: async (orderId) => {
    try {
      const token = localStorage.getItem("token");
      const headers = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${BASE_URL}/user/payment/online`, {
        method: "POST",
        headers,
        body: JSON.stringify({ orderId })
      });
      
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Failed to create online payment: ${text}`);
      }
      return await res.json();
    } catch (error) {
      console.error("Create online order API error:", error);
      throw error;
    }
  },

  verifyOnlineOrderApi: async (data) => {
    try {
      const token = localStorage.getItem("token");
      const headers = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${BASE_URL}/user/payment/verify`, {
        method: "POST",
        headers,
        body: JSON.stringify(data)
      });
      
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Failed to verify online payment: ${text}`);
      }
      return await res.text();
    } catch (error) {
      console.error("Verify online order API error:", error);
      throw error;
    }
  },

  confirmCodOrderApi: async (orderId) => {
    try {
      const token = localStorage.getItem("token");
      const headers = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${BASE_URL}/user/payment/cod`, {
        method: "POST",
        headers,
        body: JSON.stringify({ orderId })
      });
      
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Failed to confirm COD: ${text}`);
      }
      return await res.text();
    } catch (error) {
      console.error("Confirm COD API error:", error);
      throw error;
    }
  },

  getAdminOrdersApi: async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${BASE_URL}/admin/orders`, {
        headers
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Failed to fetch admin orders: ${text}`);
      }
      return await res.json();
    } catch (error) {
      console.error("Get admin orders API error:", error);
      throw error;
    }
  },

  updateOrderStatusApi: async (orderId, status) => {
    try {
      const res = await fetch(`${BASE_URL}/admin/orders/update-status`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ orderId, status })
      });

      return handleResponse(res);
    } catch (error) {
      console.error("Update order status API error:", error);
      throw error;
    }
  },

  getOrderItemsApi: async (orderId) => {
    try {
      const res = await fetch(`${BASE_URL}/user/orders/${orderId}/items`, {
        method: "GET",
        headers: getAuthHeaders()
      });
      return handleResponse(res);
    } catch (error) {
      console.error("Get order items API error:", error);
      throw error;
    }
  },

  getUserOrdersApi: async () => {
    try {
      const res = await fetch(`${BASE_URL}/user/orders/get/orders`, {
        method: "GET",
        headers: getAuthHeaders()
      });
      return handleResponse(res);
    } catch (error) {
      console.error("Get user orders API error:", error);
      throw error;
    }
  },

  getUserOrderItemsApi: async (orderId) => {
    try {
      const res = await fetch(`${BASE_URL}/user/orders/${orderId}/items`, {
        method: "GET",
        headers: getAuthHeaders()
      });
      return handleResponse(res);
    } catch (error) {
      console.error("Get user order items API error:", error);
      throw error;
    }
  },

  uploadPhotoOrderApi: async (formData) => {
    try {
      const token = getCleanToken();
      const headers = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${BASE_URL}/user/orders/photo-order`, {
        method: "POST",
        headers,
        body: formData
      });
      return handleResponse(res);
    } catch (error) {
      console.error("Upload photo order API error:", error);
      throw error;
    }
  },

  getPhotoOrdersApi: async () => {
    try {
      const token = getCleanToken();
      const headers = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${BASE_URL}/admin/orders/photo-orders`, {
        method: "GET",
        headers
      });
      return handleResponse(res);
    } catch (error) {
      console.error("Get photo orders API error:", error);
      throw error;
    }
  },

  getRewardsApi: async () => {
    try {
      const res = await fetch(`${BASE_URL}/user/orders/rewards`, {
        method: "GET",
        headers: getAuthHeaders()
      });
      return handleResponse(res);
    } catch (error) {
      console.error("Get rewards API error:", error);
      throw error;
    }
  },
};

console.log("API Module Loaded. forgotPassword exists:", !!api.forgotPassword);

export default api;
