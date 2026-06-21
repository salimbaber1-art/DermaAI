import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './components/Toast';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import Home          from './views/Home';
import Login         from './views/Login';
import Register      from './views/Register';
import Dashboard     from './views/Dashboard';
import Profile       from './views/Profile';
import About         from './views/About';
import Contact       from './views/Contact';
import VerifyEmail   from './views/VerifyEmail';
import PasswordReset from './views/PasswordReset';
import { PrivacyPage, TermsPage, DisclaimerPage } from './views/Legal';

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <div className="app-wrapper">
              <Navbar />
              <main>
                <Routes>
                  <Route path="/"                 element={<Home />} />
                  <Route path="/login"            element={<Login />} />
                  <Route path="/register"         element={<Register />} />
                  <Route path="/verify-email"     element={<VerifyEmail />} />
                  <Route path="/forgot-password"  element={<PasswordReset />} />
                  <Route path="/about"            element={<About />} />
                  <Route path="/contact"          element={<Contact />} />
                  <Route path="/privacy"          element={<PrivacyPage />} />
                  <Route path="/terms"            element={<TermsPage />} />
                  <Route path="/disclaimer"       element={<DisclaimerPage />} />

                  <Route element={<ProtectedRoute />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/profile"   element={<Profile />} />
                  </Route>

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
