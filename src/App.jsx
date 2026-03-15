// src/App.jsx - UPDATED VERSION (Settings Removed)
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { GoogleOAuthProvider } from '@react-oauth/google';

// Import ALL Context Providers
import { AuthProvider } from "./context/AuthContext";
import { HybridDataProvider } from "./context/HybridDataContext";
import { DataProvider } from "./context/DataContext"; // IMPORTANT: Add this

// Import ErrorBoundary
import ErrorBoundary from "./components/ErrorBoundary";

// Import components
import Dashboard from "./components/dashboard/Dashboard";
import Tasks from "./components/dashboard/Tasks";
import Calendar from "./components/dashboard/Calendar";
import Analytics from "./components/dashboard/Analytics";
import Profile from "./components/dashboard/Profile";
// REMOVED: import Settings from "./components/dashboard/Settings";

// Import public pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import NotFound from "./pages/NotFound";

// Protected Route component
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('taskflow_user');
  return token ? children : <Navigate to="/login" />;
};

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "46115732955-6k962ggupdeap2gg0dvvrsmcccvghoeo.apps.googleusercontent.com";

function App() {
  return (
    <ErrorBoundary>
      <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
        <AuthProvider>
          {/* CRITICAL: Wrap with BOTH providers */}
          <DataProvider>
            <HybridDataProvider>
              <BrowserRouter>
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<Landing />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<Signup />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/reset-password/:token" element={<ResetPassword />} />
                  
                  {/* Protected Dashboard Routes */}
                  <Route path="/dashboard" element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  } />
                  
                  <Route path="/tasks" element={
                    <ProtectedRoute>
                      <Tasks />
                    </ProtectedRoute>
                  } />
                  
                  <Route path="/calendar" element={
                    <ProtectedRoute>
                      <Calendar />
                    </ProtectedRoute>
                  } />
                  
                  <Route path="/analytics" element={
                    <ProtectedRoute>
                      <Analytics />
                    </ProtectedRoute>
                  } />
                  
                  <Route path="/profile" element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  } />
                  
                  {/* REMOVED: Settings Route */}
                  {/* <Route path="/settings" element={
                    <ProtectedRoute>
                      <Settings />
                    </ProtectedRoute>
                  } /> */}
                  
                  {/* Catch-all route */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </BrowserRouter>
            </HybridDataProvider>
          </DataProvider>
        </AuthProvider>
      </GoogleOAuthProvider>
    </ErrorBoundary>
  );
}

export default App;