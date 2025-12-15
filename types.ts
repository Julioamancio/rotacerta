export type Role = 'ADMIN' | 'COMPANY' | 'COURIER';

export type OrderStatus = 'NOVO' | 'ACEITO' | 'COLETA' | 'ROTA' | 'ENTREGUE';

export type SubscriptionPlan = 'MENSAL' | 'TRIMESTRAL' | 'SEMESTRAL' | 'ANUAL';

export interface User {
  id: string;
  name: string;
  email: string;
  username?: string;
  role: Role;
  avatarUrl?: string;
}

export interface CompanyProfile extends User {
  storeName: string;
  address: string;
  rating: number;
}

export interface CourierProfile extends User {
  cpf: string;
  vehiclePlate: string;
  isOnline: boolean;
  subscriptionStatus: 'ACTIVE' | 'INACTIVE';
  subscriptionPlan?: SubscriptionPlan;
  balance: number;
  rating: number;
}

export interface Product {
  id: string;
  companyId: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  prepTimeMinutes: number;
  isActive: boolean;
}

export interface Category {
  id: string;
  companyId: string;
  name: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  companyId: string;
  companyName: string;
  courierId?: string;
  courierName?: string;
  status: OrderStatus;
  items: OrderItem[];
  totalValue: number;
  deliveryFee: number;
  distanceKm: number;
  pickupAddress: string;
  deliveryAddress: string;
  customerName: string;
  customerNote?: string;
  createdAt: Date;
}

export interface DashboardMetrics {
  totalOrders: number;
  activeCouriers: number;
  activeCompanies: number;
  revenue: number;
}