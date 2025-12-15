import React, { useState, useEffect } from 'react';
import { CompanyProfile, Product, Order } from '../types';
import { api } from '../services/mockData';
import { Button, Card, Input, Modal, StatusBadge } from '../components/UI';
import { Plus, Edit2, PauseCircle, PlayCircle, MapPin, DollarSign, Clock, Link as LinkIcon } from 'lucide-react';

interface CompanyDashboardProps {
  user: CompanyProfile;
  activeTab: string;
}

export const CompanyDashboard: React.FC<CompanyDashboardProps> = ({ user, activeTab }) => {
  // State
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // New Product Form
  const [editingProduct, setEditingProduct] = useState<Partial<Product>>({});

  // New Order Form
  const [cart, setCart] = useState<{product: Product, qty: number}[]>([]);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [customerName, setCustomerName] = useState('');

  // Fetch Data
  useEffect(() => {
    setProducts(api.getProducts(user.id));
    setOrders(api.getOrdersForCompany(user.id));
  }, [user.id, refreshTrigger]);

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct.name || !editingProduct.price) return;

    const newProd = {
      ...editingProduct,
      id: editingProduct.id || '',
      companyId: user.id,
      categoryId: editingProduct.categoryId || 'cat-1', // Default mock category
      isActive: editingProduct.isActive ?? true,
      imageUrl: editingProduct.imageUrl || `https://picsum.photos/200?r=${Math.random()}`
    } as Product;

    api.saveProduct(newProd);
    setIsProductModalOpen(false);
    setRefreshTrigger(prev => prev + 1);
  };

  const toggleProduct = (id: string) => {
    api.toggleProductStatus(id);
    setRefreshTrigger(prev => prev + 1);
  };

  const handleCreateOrder = () => {
    if (cart.length === 0 || !deliveryAddress || !customerName) return;

    const totalValue = cart.reduce((acc, item) => acc + (item.product.price * item.qty), 0);
    
    api.createOrder({
        companyId: user.id,
        companyName: user.storeName,
        pickupAddress: user.address,
        deliveryAddress: deliveryAddress,
        customerName: customerName,
        totalValue: totalValue,
        deliveryFee: 5 + (Math.random() * 10), // Mock calc
        distanceKm: 2 + (Math.random() * 5), // Mock calc
        items: cart.map(c => ({
            productId: c.product.id,
            productName: c.product.name,
            quantity: c.qty,
            unitPrice: c.product.price
        }))
    });

    setIsOrderModalOpen(false);
    setCart([]);
    setDeliveryAddress('');
    setCustomerName('');
    setRefreshTrigger(prev => prev + 1);
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
        const existing = prev.find(p => p.product.id === product.id);
        if (existing) {
            return prev.map(p => p.product.id === product.id ? {...p, qty: p.qty + 1} : p);
        }
        return [...prev, { product, qty: 1 }];
    });
  };

  // --- RENDER ---
  
  if (activeTab === 'orders') {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-slate-800">Pedidos</h2>
          <Button onClick={() => setIsOrderModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Novo Pedido
          </Button>
        </div>

        <div className="grid gap-4">
            {orders.length === 0 && <p className="text-slate-500 text-center py-8">Nenhum pedido encontrado.</p>}
            {orders.map(order => (
                <Card key={order.id} className="p-4 border-l-4 border-l-red-500">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="font-bold text-lg">#{order.id.split('-')[1]}</span>
                                <StatusBadge status={order.status} />
                            </div>
                            <p className="text-slate-600 flex items-center gap-1 text-sm">
                                <Clock className="w-3 h-3" /> 
                                {new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </p>
                        </div>
                        <div className="text-right">
                             <p className="font-bold text-lg">R$ {(order.totalValue + order.deliveryFee).toFixed(2)}</p>
                             <p className="text-xs text-slate-500">Taxa: R$ {order.deliveryFee.toFixed(2)}</p>
                        </div>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-4 text-sm mb-4">
                         <div className="bg-slate-50 p-3 rounded">
                             <p className="font-semibold mb-1">Cliente</p>
                             <p>{order.customerName}</p>
                             <p className="text-slate-500 truncate">{order.deliveryAddress}</p>
                         </div>
                         <div className="bg-slate-50 p-3 rounded">
                             <p className="font-semibold mb-1">Entregador</p>
                             {order.courierName ? (
                                 <p className="text-red-700 font-medium">{order.courierName}</p>
                             ) : (
                                 <p className="text-slate-400 italic">Aguardando...</p>
                             )}
                         </div>
                    </div>

                    <div className="border-t pt-3">
                         <p className="text-xs font-semibold text-slate-500 mb-2">ITENS</p>
                         <ul className="space-y-1">
                             {order.items.map((item, idx) => (
                                 <li key={idx} className="flex justify-between text-sm">
                                     <span>{item.quantity}x {item.productName}</span>
                                     <span className="text-slate-600">R$ {(item.quantity * item.unitPrice).toFixed(2)}</span>
                                 </li>
                             ))}
                         </ul>
                    </div>
                </Card>
            ))}
        </div>

        <Modal title="Novo Pedido" isOpen={isOrderModalOpen} onClose={() => setIsOrderModalOpen(false)}>
            <div className="space-y-4">
                <Input label="Nome do Cliente" value={customerName} onChange={e => setCustomerName(e.target.value)} />
                <Input label="Endereço de Entrega" value={deliveryAddress} onChange={e => setDeliveryAddress(e.target.value)} />
                
                <div className="border-t pt-4">
                    <p className="font-medium mb-2">Adicionar Produtos</p>
                    <div className="max-h-40 overflow-y-auto space-y-2 mb-4">
                        {products.filter(p => p.isActive).map(p => (
                            <div key={p.id} className="flex justify-between items-center p-2 hover:bg-slate-50 rounded border">
                                <span className="text-sm truncate w-2/3">{p.name}</span>
                                <Button size="sm" variant="ghost" onClick={() => addToCart(p)} className="text-xs py-1 px-2 h-auto">
                                    + R$ {p.price.toFixed(2)}
                                </Button>
                            </div>
                        ))}
                    </div>

                    <div className="bg-slate-100 p-3 rounded mb-4">
                        <p className="text-xs font-bold text-slate-500 uppercase">Resumo</p>
                        {cart.map((item, i) => (
                             <div key={i} className="flex justify-between text-sm">
                                 <span>{item.qty}x {item.product.name}</span>
                                 <span>R$ {(item.qty * item.product.price).toFixed(2)}</span>
                             </div>
                        ))}
                        <div className="flex justify-between font-bold mt-2 pt-2 border-t border-slate-300">
                             <span>Total</span>
                             <span>R$ {cart.reduce((acc, i) => acc + (i.qty * i.product.price), 0).toFixed(2)}</span>
                        </div>
                    </div>
                </div>
                
                <Button className="w-full" onClick={handleCreateOrder} disabled={cart.length === 0}>
                    Criar Pedido
                </Button>
            </div>
        </Modal>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Cardápio</h2>
        <Button onClick={() => { setEditingProduct({}); setIsProductModalOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />
          Novo Produto
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map(product => (
          <Card key={product.id} className="relative group">
            <div className="aspect-video w-full bg-slate-200 overflow-hidden">
                <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                <div className="absolute top-2 right-2">
                    <StatusBadge status={product.isActive ? 'ACTIVE' : 'PAUSADO'} />
                </div>
            </div>
            <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg leading-tight">{product.name}</h3>
                    <span className="font-semibold text-red-600">R$ {product.price.toFixed(2)}</span>
                </div>
                <p className="text-sm text-slate-500 mb-4 h-10 overflow-hidden">{product.description}</p>
                <div className="flex gap-2">
                    <Button variant="outline" className="flex-1 text-sm" onClick={() => { setEditingProduct(product); setIsProductModalOpen(true); }}>
                        <Edit2 className="w-3 h-3 mr-1" /> Editar
                    </Button>
                    <Button 
                        variant={product.isActive ? "secondary" : "primary"} 
                        className="flex-1 text-sm"
                        onClick={() => toggleProduct(product.id)}
                    >
                        {product.isActive ? <PauseCircle className="w-3 h-3 mr-1" /> : <PlayCircle className="w-3 h-3 mr-1" />}
                        {product.isActive ? 'Pausar' : 'Ativar'}
                    </Button>
                </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal title={editingProduct.id ? "Editar Produto" : "Novo Produto"} isOpen={isProductModalOpen} onClose={() => setIsProductModalOpen(false)}>
         <form onSubmit={handleSaveProduct} className="space-y-4">
            <Input 
                label="Nome" 
                value={editingProduct.name || ''} 
                onChange={e => setEditingProduct({...editingProduct, name: e.target.value})} 
                required 
            />
            <Input 
                label="Descrição" 
                value={editingProduct.description || ''} 
                onChange={e => setEditingProduct({...editingProduct, description: e.target.value})} 
            />
             <div className="grid grid-cols-2 gap-4">
                <Input 
                    label="Preço (R$)" 
                    type="number" step="0.01"
                    value={editingProduct.price || ''} 
                    onChange={e => setEditingProduct({...editingProduct, price: parseFloat(e.target.value)})} 
                    required 
                />
                 <Input 
                    label="Preparo (min)" 
                    type="number"
                    value={editingProduct.prepTimeMinutes || ''} 
                    onChange={e => setEditingProduct({...editingProduct, prepTimeMinutes: parseInt(e.target.value)})} 
                />
             </div>
             
             {/* New Image URL Input */}
             <div>
               <label className="block text-sm font-medium text-slate-700 mb-1">
                  URL da Imagem (Google / GitHub)
               </label>
               <div className="flex gap-2">
                 <div className="relative w-full">
                    <LinkIcon className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                    <input 
                      className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-red-500 focus:border-red-500"
                      value={editingProduct.imageUrl || ''} 
                      onChange={e => setEditingProduct({...editingProduct, imageUrl: e.target.value})} 
                      placeholder="https://..."
                    />
                 </div>
               </div>
               <p className="text-xs text-slate-500 mt-1">
                 Cole o link direto da imagem aqui.
               </p>
               {editingProduct.imageUrl && (
                 <div className="mt-2 w-full h-32 bg-slate-100 rounded-lg overflow-hidden">
                    <img 
                      src={editingProduct.imageUrl} 
                      alt="Preview" 
                      className="w-full h-full object-cover" 
                      onError={(e) => (e.currentTarget.src = 'https://placehold.co/600x400?text=Erro+na+Imagem')}
                    />
                 </div>
               )}
             </div>

             <Button type="submit" className="w-full">Salvar Produto</Button>
         </form>
      </Modal>
    </div>
  );
};