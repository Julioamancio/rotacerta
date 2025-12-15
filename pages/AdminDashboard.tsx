import React from 'react';
import { api } from '../services/mockData';
import { Card, StatusBadge } from '../components/UI';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { User, CourierProfile } from '../types';

export const AdminDashboard: React.FC = () => {
  const metrics = api.getMetrics();
  const users = api.getUsers();

  const chartData = [
    { name: 'Jan', orders: 400 },
    { name: 'Feb', orders: 300 },
    { name: 'Mar', orders: 600 },
    { name: 'Apr', orders: 800 },
    { name: 'May', orders: 500 },
    { name: 'Jun', orders: 900 },
  ];

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-slate-800">Visão Geral do Admin</h2>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs font-bold text-slate-500 uppercase">Faturamento Total</p>
          <p className="text-2xl font-bold text-slate-900">R$ {metrics.revenue.toLocaleString('pt-BR')}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-bold text-slate-500 uppercase">Pedidos</p>
          <p className="text-2xl font-bold text-red-600">{metrics.totalOrders}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-bold text-slate-500 uppercase">Motoboys Ativos</p>
          <p className="text-2xl font-bold text-rose-600">{metrics.activeCouriers}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-bold text-slate-500 uppercase">Empresas</p>
          <p className="text-2xl font-bold text-orange-600">{metrics.activeCompanies}</p>
        </Card>
      </div>

      {/* Chart */}
      <Card className="p-6 h-80">
        <h3 className="font-bold text-lg mb-4">Volume de Entregas (Semestral)</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="orders" fill="#dc2626" radius={[4, 4, 0, 0]} /> 
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Users List */}
      <Card className="overflow-hidden">
        <div className="px-6 py-4 border-b">
          <h3 className="font-bold text-lg">Usuários Recentes</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium">
              <tr>
                <th className="px-6 py-3">Nome</th>
                <th className="px-6 py-3">Tipo</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="px-6 py-3 flex items-center gap-2">
                    <img src={u.avatarUrl} className="w-8 h-8 rounded-full" alt="" />
                    <div>
                      <p className="font-medium text-slate-900">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    <span className="text-xs font-bold bg-slate-100 px-2 py-1 rounded">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-3">
                    {u.role === 'COURIER' ? (
                       <StatusBadge status={(u as CourierProfile).subscriptionStatus || 'INACTIVE'} />
                    ) : (
                       <StatusBadge status="ACTIVE" />
                    )}
                  </td>
                  <td className="px-6 py-3 text-slate-400">
                    <button className="hover:text-red-600">Editar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};