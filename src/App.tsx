import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";

// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";

// User Pages
import UserDashboard from "./pages/User/UserDashboard";
import FindATM from "./pages/User/FindATM";
import Notifications from "./pages/User/Notifications";
import Settings from "./pages/User/Settings";
import Transactions from "./pages/User/Transactions";

// Admin Pages
import AdminDashboard from "./pages/Admin/AdminDashboard";
import AdminATMs from "./pages/Admin/AdminATMs";
import AdminPredictions from "./pages/Admin/AdminPredictions";
import AdminMaintenance from "./pages/Admin/AdminMaintenance";
import AdminSettings from "./pages/Admin/AdminSettings";
import AdminAlerts from "./pages/Admin/AdminAlerts";

// Components
import ProtectedRoute from "./components/ProtectedRoute";
import LoadingSpinner from "./components/LoadingSpinner";

const queryClient = new QueryClient();

// Root component to handle redirection based on user role
const Root = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  return user.role === 'admin' 
    ? <Navigate to="/admin" /> 
    : <Navigate to="/dashboard" />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Redirect root based on auth status and role */}
            <Route path="/" element={<Root />} />
            
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* User routes */}
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <UserDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/find-atm" 
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <FindATM />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/notifications" 
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <Notifications />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/settings" 
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <Settings />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/transactions" 
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <Transactions />
                </ProtectedRoute>
              } 
            />
            
            {/* Admin routes */}
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/atms" 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminATMs />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/predictions" 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminPredictions />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/maintenance" 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminMaintenance />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/settings" 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminSettings />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/alerts" 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminAlerts />
                </ProtectedRoute>
              } 
            />
            
            {/* 404 Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
