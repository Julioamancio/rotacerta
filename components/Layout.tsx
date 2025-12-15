import React, { useState } from 'react';
import { User } from '../types';
import { LogOut, LayoutDashboard, Package, ShoppingBag, Truck, UserCircle, Menu, X, DollarSign, Bike } from 'lucide-react';

interface LayoutProps {
  user: User;
  onLogout: () => void;
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ user, onLogout, children, activeTab, setActiveTab }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const getNavItems = () => {
    if (user.role === 'ADMIN') {
      return [
        { id: 'overview', label: 'Visão Geral', icon: LayoutDashboard },
        { id: 'users', label: 'Usuários', icon: UserCircle },
      ];
    } else if (user.role === 'COMPANY') {
      return [
        { id: 'products', label: 'Cardápio', icon: ShoppingBag },
        { id: 'orders', label: 'Pedidos', icon: Package },
      ];
    } else {
      // Courier
      return [
        { id: 'available', label: 'Disponíveis', icon: Package },
        { id: 'active', label: 'Minhas Entregas', icon: Bike },
        { id: 'earnings', label: 'Ganhos', icon: DollarSign },
      ];
    }
  };

  const navItems = getNavItems();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b p-4 flex justify-between items-center sticky top-0 z-20">
        <div className="flex items-center gap-2 font-bold text-red-600 text-xl">
          <Truck className="w-6 h-6" />
          <span>RotaCerta</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar (Desktop) / Mobile Menu Overlay */}
      <aside className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 text-white transform transition-transform duration-200 ease-in-out
        md:relative md:translate-x-0
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="h-full flex flex-col">
          <div className="p-6 border-b border-slate-700 flex items-center gap-3">
            <Truck className="w-8 h-8 text-red-500" />
            <span className="text-xl font-bold">RotaCerta</span>
          </div>

          <div className="p-6 border-b border-slate-800">
             <div className="flex items-center gap-3">
                <img src={user.avatarUrl} alt="Avatar" className="w-10 h-10 rounded-full bg-slate-700" />
                <div>
                   <p className="font-medium text-sm">{user.name}</p>
                   <p className="text-xs text-slate-400 capitalize">{user.role.toLowerCase()}</p>
                </div>
             </div>
          </div>

          <nav className="flex-1 p-4 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === item.id 
                    ? 'bg-red-600 text-white' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-slate-800">
            <button 
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"
            >
              <LogOut className="w-5 h-5" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto h-[calc(100vh-64px)] md:h-screen">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav (Courier Only) */}
      {user.role === 'COURIER' && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around p-3 z-40 text-xs">
           {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center gap-1 ${activeTab === item.id ? 'text-red-600' : 'text-slate-400'}`}
              >
                <item.icon className="w-6 h-6" />
                <span>{item.label}</span>
              </button>
           ))}
        </div>
      )}
    </div>
  );
};