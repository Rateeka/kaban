import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { TeamProvider } from './context/TeamContext';
import { ThemeProvider } from './context/ThemeContext';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import DashboardPage from './pages/DashboardPage';
import BoardPage from './pages/BoardPage';
import Spinner from './components/ui/Spinner';
import AppLayout from './components/layout/AppLayout';
import './App.css';

function ProtectedRoute({ children }) {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-base)]">
        <Spinner size="lg" />
      </div>
    );
  }
  
  if (!currentUser) return <Navigate to="/login" />;

  return children;
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <TeamProvider>
          <Router>
            <Toaster 
              position="bottom-right" 
              toastOptions={{ 
                style: { 
                  background: 'var(--bg-surface)', 
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border)' 
                } 
              }} 
            />
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <AppLayout>
                      <DashboardPage />
                    </AppLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/board"
                element={
                  <ProtectedRoute>
                    <AppLayout>
                      <BoardPage />
                    </AppLayout>
                  </ProtectedRoute>
                }
              />
              <Route path="/" element={<Navigate to="/dashboard" />} />
            </Routes>
          </Router>
        </TeamProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
