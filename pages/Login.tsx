import React, { useState, useEffect } from 'react';
import { Truck, CheckCircle, Globe, Eye, EyeOff } from 'lucide-react';
import { Button, Input, Card } from '../components/UI';
import { api } from '../services/mockData';
import { User, Role } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
}

// Background Images for Carousel
const BACKGROUND_IMAGES = [
  "https://images.unsplash.com/photo-1617347454431-f49d7ff5c3b1?q=80&w=2015&auto=format&fit=crop", // Delivery guy on bike
  "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?q=80&w=2664&auto=format&fit=crop", // Restaurant/Food
  "https://images.unsplash.com/photo-1585759071429-1646f76ab8c7?q=80&w=2070&auto=format&fit=crop", // Map/Logistics
  "https://images.unsplash.com/photo-1526367790999-0150786686a2?q=80&w=2071&auto=format&fit=crop", // Packages/Logistics
  "https://images.unsplash.com/photo-1586880244406-556ebe35f282?q=80&w=2574&auto=format&fit=crop" // Warehouse
];

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [currentBgIndex, setCurrentBgIndex] = useState(0);
  
  // Login State
  const [identifier, setIdentifier] = useState('admin@rotacerta.com'); 
  const [password, setPassword] = useState('123456');
  const [showPassword, setShowPassword] = useState(false);
  
  // Register State
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<Role>('COMPANY');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Carousel Logic
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBgIndex((prev) => (prev + 1) % BACKGROUND_IMAGES.length);
    }, 5000); 
    return () => clearInterval(interval);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    setTimeout(() => {
      const user = api.login(identifier, password);
      if (user) {
        onLogin(user);
      } else {
        setError('Usuário/E-mail ou senha inválidos.');
      }
      setLoading(false);
    }, 800);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    setTimeout(() => {
      if (!regName || !regEmail || !regPassword) {
        setError('Preencha todos os campos.');
        setLoading(false);
        return;
      }
      const newUser = api.register(regName, regEmail, regPassword, regRole);
      onLogin(newUser);
      setLoading(false);
    }, 800);
  };

  const handleGoogleLogin = () => {
    setLoading(true);
    setTimeout(() => {
        const targetEmail = isRegistering ? (regEmail || 'usuario.google@gmail.com') : (identifier.includes('@') ? identifier : 'usuario.google@gmail.com');
        let user = api.login(targetEmail, '123456'); 
        if (!user) {
            const role = isRegistering ? regRole : 'COMPANY';
            user = api.register('Usuário Google', targetEmail, '123456', role);
        }
        onLogin(user);
        setLoading(false);
    }, 1000);
  };

  const users = [
    { label: 'Admin', value: 'admin' },
    { label: 'Empresa', value: 'bk_matriz' },
    { label: 'Motoboy', value: 'joao_moto' },
  ];

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center font-sans p-4">
      
      {/* Fixed Background Container */}
      <div className="fixed inset-0 z-0 overflow-hidden bg-slate-900">
        {BACKGROUND_IMAGES.map((img, index) => (
          <div 
            key={index}
            className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out ${index === currentBgIndex ? 'opacity-100' : 'opacity-0'}`}
            style={{ backgroundImage: `url(${img})` }}
          />
        ))}
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[3px]"></div>
      </div>

      {/* Content Container */}
      <div className="relative z-10 w-full max-w-md flex flex-col items-center">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-600 text-white mb-4 shadow-lg ring-4 ring-red-500/30">
            <Truck className="w-8 h-8" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight drop-shadow-md">RotaCerta</h1>
          <p className="text-red-100 mt-2 font-medium text-lg drop-shadow">O seu hub de entregas inteligente</p>
        </div>

        <Card className="w-full p-6 md:p-8 shadow-2xl border-0 bg-white/95 backdrop-blur-sm rounded-xl">
          {/* TABS */}
          <div className="flex border-b border-slate-200 mb-6">
            <button
              className={`flex-1 pb-3 text-sm font-medium transition-colors ${!isRegistering ? 'border-b-2 border-red-500 text-red-600' : 'text-slate-500 hover:text-slate-700'}`}
              onClick={() => { setIsRegistering(false); setError(''); }}
            >
              Entrar
            </button>
            <button
              className={`flex-1 pb-3 text-sm font-medium transition-colors ${isRegistering ? 'border-b-2 border-red-500 text-red-600' : 'text-slate-500 hover:text-slate-700'}`}
              onClick={() => { setIsRegistering(true); setError(''); }}
            >
              Criar Conta
            </button>
          </div>

          {/* SOCIAL LOGIN */}
          <button 
             type="button"
             onClick={handleGoogleLogin}
             disabled={loading}
             className="w-full flex items-center justify-center gap-2 bg-white border border-slate-300 text-slate-700 font-medium py-2.5 rounded-lg hover:bg-slate-50 transition-colors mb-6 disabled:opacity-50 active:scale-[0.98]"
          >
             <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
             </svg>
             <span>{isRegistering ? 'Cadastrar com Google' : 'Entrar com Google'}</span>
          </button>

          <div className="relative mb-6">
             <div className="absolute inset-0 flex items-center">
               <div className="w-full border-t border-slate-200"></div>
             </div>
             <div className="relative flex justify-center text-sm">
               <span className="px-2 bg-white text-slate-500">Acesse sua conta</span>
             </div>
          </div>

          {!isRegistering ? (
            // --- LOGIN FORM ---
            <form onSubmit={handleLogin} className="flex flex-col gap-5">
              
              <div className="w-full">
                <label className="block text-sm font-bold text-slate-700 mb-1.5" htmlFor="login-id">
                   Login (E-mail ou Usuário)
                </label>
                <input 
                  id="login-id"
                  type="text"
                  name="identifier"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all bg-white text-slate-900"
                  placeholder="Ex: admin ou seu@email.com"
                  autoComplete="username"
                  required
                />
              </div>

              <div className="w-full">
                <label className="block text-sm font-bold text-slate-700 mb-1.5" htmlFor="login-pass">
                   Senha de Acesso
                </label>
                <div className="relative">
                  <input 
                    id="login-pass"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-4 pr-12 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all bg-white text-slate-900"
                    placeholder="••••••"
                    autoComplete="current-password"
                    required
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-200"
                    aria-label={showPassword ? "Ocultar senha" : "Ver senha"}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end -mt-1">
                  <a href="#" className="text-sm text-red-600 hover:text-red-700 font-medium">Esqueceu a senha?</a>
              </div>
              
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg animate-pulse">
                  {error}
                </div>
              )}
              
              <Button type="submit" className="w-full py-3 mt-1 text-base font-semibold shadow-md active:scale-[0.98]" isLoading={loading}>
                Entrar no Sistema
              </Button>
            </form>
          ) : (
            // --- REGISTER FORM ---
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-2 gap-3 mb-2">
                 <button
                    type="button"
                    onClick={() => setRegRole('COMPANY')}
                    className={`p-3 rounded-lg border text-sm font-medium flex flex-col items-center gap-2 transition-all ${regRole === 'COMPANY' ? 'border-red-500 bg-red-50 text-red-700 ring-2 ring-red-100' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                 >
                    <Globe className="w-5 h-5" />
                    Sou Empresa
                 </button>
                 <button
                    type="button"
                    onClick={() => setRegRole('COURIER')}
                    className={`p-3 rounded-lg border text-sm font-medium flex flex-col items-center gap-2 transition-all ${regRole === 'COURIER' ? 'border-red-500 bg-red-50 text-red-700 ring-2 ring-red-100' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                 >
                    <Truck className="w-5 h-5" />
                    Sou Entregador
                 </button>
              </div>

              <Input 
                label="Nome Completo / Razão Social" 
                value={regName} 
                onChange={(e) => setRegName(e.target.value)}
                required 
              />
              <Input 
                label="E-mail" 
                type="email" 
                value={regEmail} 
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="seu@email.com"
                required 
              />
               
               <div className="w-full">
                <label className="block text-sm font-medium text-slate-700 mb-1">
                   Criar Senha
                </label>
                <div className="relative">
                  <input 
                    type={showPassword ? 'text' : 'password'}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full pl-3 pr-10 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-red-500 focus:border-red-500 outline-none"
                    placeholder="Mínimo 6 caracteres"
                    required 
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              
              {error && <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>}
              
              <Button type="submit" className="w-full py-3 mt-2 font-semibold shadow-sm" isLoading={loading}>
                Criar Conta Grátis
              </Button>
            </form>
          )}

          {!isRegistering && (
            <div className="mt-8 pt-6 border-t border-slate-100">
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2">Teste Rápido (Senha: 123456)</p>
              <div className="flex flex-wrap gap-2">
                {users.map((u) => (
                  <button
                    key={u.value}
                    onClick={() => { setIdentifier(u.value); setPassword('123456'); }}
                    className="text-xs px-2 py-1.5 rounded bg-slate-100 hover:bg-red-50 hover:text-red-600 transition-colors flex items-center gap-1.5 border border-transparent hover:border-red-200"
                  >
                    <CheckCircle className={`w-3 h-3 ${identifier === u.value ? 'text-red-600' : 'text-slate-300'}`} />
                    {u.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}