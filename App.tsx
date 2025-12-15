import React, { useState } from 'react';
import { Login } from './pages/Login';
import { CompanyDashboard } from './pages/CompanyDashboard';
import { CourierDashboard } from './pages/CourierDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { Layout } from './components/Layout';
import { User, CompanyProfile, CourierProfile } from './types';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<string>('overview');

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    // Set default initial tab based on role
    if (loggedInUser.role === 'ADMIN') setActiveTab('overview');
    if (loggedInUser.role === 'COMPANY') setActiveTab('orders');
    if (loggedInUser.role === 'COURIER') setActiveTab('available');
  };

  const handleLogout = () => {
    setUser(null);
    setActiveTab('');
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Layout 
      user={user} 
      onLogout={handleLogout} 
      activeTab={activeTab} 
      setActiveTab={setActiveTab}
    >
      {user.role === 'ADMIN' && <AdminDashboard />}
      
      {user.role === 'COMPANY' && (
        <CompanyDashboard 
          user={user as CompanyProfile} 
          activeTab={activeTab} 
        />
      )}
      
      {user.role === 'COURIER' && (
        <CourierDashboard 
          user={user as CourierProfile} 
          activeTab={activeTab} 
        />
      )}
    </Layout>
  );
}

export default App;