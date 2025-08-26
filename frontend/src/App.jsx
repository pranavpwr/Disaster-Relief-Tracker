import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import RealTimeNotifications from './components/RealTimeNotifications';
import ConnectionStatus from './components/ConnectionStatus';
import Home from './pages/Home';
import CitizenDashboard from './pages/CitizenDashboard';
import NGODashboard from './pages/NGODashboard';
import PrivateRoute from './components/PrivateRoute';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gradient-to-br from-sky-50 via-indigo-50 to-purple-50">
          <Navbar />
          <RealTimeNotifications />
          <ConnectionStatus />
          <main className="max-w-7xl mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route 
                path="/citizen" 
                element={
                  <PrivateRoute allowedRoles={['citizen']}>
                    <CitizenDashboard />
                  </PrivateRoute>
                } 
              />
              <Route 
                path="/ngo" 
                element={
                  <PrivateRoute allowedRoles={['ngo']}>
                    <NGODashboard />
                  </PrivateRoute>
                } 
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App; 