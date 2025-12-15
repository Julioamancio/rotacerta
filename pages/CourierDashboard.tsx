import React, { useState, useEffect } from 'react';
import { CourierProfile, Order } from '../types';
import { api } from '../services/mockData';
import { Button, Card, StatusBadge } from '../components/UI';
import { MapPin, Navigation, Package, DollarSign, Clock, AlertTriangle, CheckCircle } from 'lucide-react';

interface CourierDashboardProps {
  user: CourierProfile;
  activeTab: string;
}

export const CourierDashboard: React.FC<CourierDashboardProps> = ({ user, activeTab }) => {
  const [availableOrders, setAvailableOrders] = useState<Order[]>([]);
  const [myDeliveries, setMyDeliveries] = useState<Order[]>([]);
  const [history, setHistory] = useState<Order[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Check subscription first
  if (user.subscriptionStatus !== 'ACTIVE') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
        <div className="bg-red-100 p-4 rounded-full mb-6">
            <AlertTriangle className="w-12 h-12 text-red-600" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Assinatura Inativa</h2>
        <p className="text-slate-600 mb-8 max-w-md">
          Para continuar recebendo pedidos e lucrando com a RotaCerta, você precisa reativar seu plano.
        </p>
        
        <div className="grid gap-4 w-full max-w-sm">
            <Card className="p-4 border border-red-500 relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-red-500 text-white text-xs px-2 py-1">Popular</div>
                <h3 className="font-bold text-lg">Plano Mensal</h3>
                <p className="text-2xl font-bold text-red-600">R$ 19,90<span className="text-sm font-normal text-slate-500">/mês</span></p>
                <Button 
                    className="w-full mt-4" 
                    onClick={() => {
                        api.renewSubscription(user.id);
                        window.location.reload(); // Quick dirty reload to reflect state in mock env
                    }}
                >
                    Renovar Agora
                </Button>
            </Card>
        </div>
      </div>
    );
  }

  useEffect(() => {
    // Mock location fetching
    setAvailableOrders(api.getAvailableOrdersForCourier(-23.550520, -46.633308));
    setMyDeliveries(api.getMyDeliveries(user.id));
    setHistory(api.getHistory(user.id));
  }, [user.id, refreshTrigger]);

  const handleAcceptOrder = (orderId: string) => {
    api.updateOrderStatus(orderId, 'ACEITO', user.id);
    setRefreshTrigger(prev => prev + 1);
  };

  const advanceOrderStatus = (order: Order) => {
      const flow = ['NOVO', 'ACEITO', 'COLETA', 'ROTA', 'ENTREGUE'];
      const currentIndex = flow.indexOf(order.status);
      if (currentIndex < flow.length - 1) {
          const nextStatus = flow[currentIndex + 1] as any;
          api.updateOrderStatus(order.id, nextStatus, user.id);
          setRefreshTrigger(prev => prev + 1);
      }
  };

  const renderOrderCard = (order: Order, type: 'available' | 'active' | 'history') => (
    <Card key={order.id} className="p-4 mb-4">
        <div className="flex justify-between items-start mb-3">
            <div className="flex items-center gap-2">
                <div className="bg-slate-100 p-2 rounded-lg">
                    <Package className="w-6 h-6 text-slate-600" />
                </div>
                <div>
                    <h3 className="font-bold text-sm">{order.companyName}</h3>
                    <p className="text-xs text-slate-500">#{order.id.split('-')[1]}</p>
                </div>
            </div>
            <div className="text-right">
                <div className="flex items-center text-red-600 font-bold">
                    <DollarSign className="w-4 h-4" />
                    <span>{order.deliveryFee.toFixed(2)}</span>
                </div>
                <p className="text-xs text-slate-400">{order.distanceKm.toFixed(1)} km</p>
            </div>
        </div>

        <div className="space-y-3 relative">
            {/* Timeline Line */}
            <div className="absolute left-[7px] top-2 bottom-6 w-0.5 bg-slate-200 z-0"></div>

            <div className="flex gap-3 relative z-10">
                <div className="w-4 h-4 rounded-full bg-slate-200 border-2 border-slate-400 mt-0.5 shrink-0"></div>
                <div>
                    <p className="text-xs font-bold text-slate-500 uppercase">Retirada</p>
                    <p className="text-sm text-slate-800">{order.pickupAddress}</p>
                </div>
            </div>
            <div className="flex gap-3 relative z-10">
                <div className="w-4 h-4 rounded-full bg-red-100 border-2 border-red-500 mt-0.5 shrink-0"></div>
                <div>
                    <p className="text-xs font-bold text-slate-500 uppercase">Entrega</p>
                    <p className="text-sm text-slate-800">{order.deliveryAddress}</p>
                </div>
            </div>
        </div>

        <div className="mt-4 pt-3 border-t">
            {type === 'available' && (
                <Button className="w-full" onClick={() => handleAcceptOrder(order.id)}>
                    Aceitar Corrida
                </Button>
            )}
            {type === 'active' && (
                <div className="space-y-2">
                    <div className="flex justify-between items-center text-sm mb-2">
                        <span className="text-slate-500">Status Atual:</span>
                        <StatusBadge status={order.status} />
                    </div>
                    <Button 
                        className="w-full" 
                        variant={order.status === 'ENTREGUE' ? 'ghost' : 'primary'}
                        onClick={() => advanceOrderStatus(order)}
                        disabled={order.status === 'ENTREGUE'}
                    >
                        {order.status === 'ACEITO' && 'Confirmar Coleta'}
                        {order.status === 'COLETA' && 'Iniciar Rota'}
                        {order.status === 'ROTA' && 'Confirmar Entrega'}
                        {order.status === 'ENTREGUE' && 'Entregue'}
                    </Button>
                    <Button variant="outline" className="w-full text-xs" onClick={() => alert("Funcionalidade de abrir mapa (Waze/Maps)")}>
                        <Navigation className="w-3 h-3 mr-2" /> Abrir GPS
                    </Button>
                </div>
            )}
            {type === 'history' && (
                 <div className="flex items-center justify-center text-red-600 text-sm font-medium gap-2">
                     <CheckCircle className="w-4 h-4" /> Concluído
                 </div>
            )}
        </div>
    </Card>
  );

  // VIEW ROUTING
  if (activeTab === 'earnings') {
      return (
          <div className="space-y-6">
              <h2 className="text-xl font-bold">Meus Ganhos</h2>
              <div className="grid grid-cols-2 gap-4">
                  <Card className="p-4 bg-red-50 border-red-100">
                      <p className="text-xs text-red-600 font-bold uppercase">Saldo Atual</p>
                      <p className="text-2xl font-bold text-red-800">R$ {user.balance.toFixed(2)}</p>
                  </Card>
                  <Card className="p-4">
                      <p className="text-xs text-slate-500 font-bold uppercase">Corridas Hoje</p>
                      <p className="text-2xl font-bold text-slate-800">{history.length}</p>
                  </Card>
              </div>
              <div>
                  <h3 className="font-semibold mb-2 text-slate-700">Histórico Recente</h3>
                  {history.length === 0 && <p className="text-sm text-slate-500">Nenhuma entrega realizada.</p>}
                  {history.map(o => renderOrderCard(o, 'history'))}
              </div>
          </div>
      )
  }

  if (activeTab === 'active') {
      return (
          <div className="space-y-4">
               <h2 className="text-xl font-bold">Minhas Entregas</h2>
               {myDeliveries.length === 0 && (
                   <div className="text-center py-10">
                       <Package className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                       <p className="text-slate-500">Você não tem entregas em andamento.</p>
                       <Button variant="ghost" className="mt-2 text-red-600" onClick={() => document.getElementById('tab-available')?.click()}>
                           Ver disponíveis
                       </Button>
                   </div>
               )}
               {myDeliveries.map(o => renderOrderCard(o, 'active'))}
          </div>
      )
  }

  // Default: Available
  return (
    <div className="space-y-4">
        <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Pedidos Disponíveis</h2>
            <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full animate-pulse">
                Procurando...
            </span>
        </div>
        
        {availableOrders.length === 0 && (
            <p className="text-slate-500 text-center py-10">Nenhum pedido na sua região agora.</p>
        )}

        {availableOrders.map(o => renderOrderCard(o, 'available'))}
    </div>
  );
};