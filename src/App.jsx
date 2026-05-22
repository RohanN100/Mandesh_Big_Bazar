import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import About from './pages/About'
import MyOrders from './pages/MyOrders'
import Contact from './pages/Contact'
import CategoryPage from './pages/CategoryPage'
import ProductPage from './pages/ProductPage'
import CartDrawer from './components/CartDrawer'
import LoginModal from './components/LoginModal'
import CheckoutModal from './components/CheckoutModal'
import RewardsDashboard from './components/RewardsDashboard'
import LogoutConfirm from './components/LogoutConfirm'
import ScrollToTop from './components/ScrollToTop'
import AdminRoute from './components/AdminRoute'
import AdminDashboard from './pages/AdminDashboard'
import OAuthSuccess from './pages/OAuthSuccess'

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="min-h-screen bg-gray-50 flex flex-col font-sans selection:bg-orange-200 selection:text-orange-900">
            <Routes>
              {/* Admin Routes - No Navbar/Footer here */}
              <Route path="/admin/*" element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              } />

              {/* Main App Routes with Navbar/Footer */}
              <Route path="/*" element={
                <>
                  <Navbar />
                  <CartDrawer />
                  <LoginModal />
                  <CheckoutModal />
                  <RewardsDashboard />
                  <LogoutConfirm />
                  <main className="flex-grow relative z-0">
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/about" element={<About />} />
                      <Route path="/orders" element={<MyOrders />} />
                      <Route path="/contact" element={<Contact />} />
                      <Route path="/category/:categoryId" element={<CategoryPage />} />
                      <Route path="/product/:productId" element={<ProductPage />} />
                      <Route path="/oauth-success" element={<OAuthSuccess />} />
                    </Routes>
                  </main>
                  <Footer />
                </>
              } />
            </Routes>
          </div>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  )
}

export default App
