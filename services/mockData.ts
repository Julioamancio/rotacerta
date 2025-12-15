import { User, CompanyProfile, CourierProfile, Product, Category, Order, OrderStatus, DashboardMetrics, Role } from '../types';

// --- SEED DATA ---

// Extending local types to include password for mock purposes
type MockUser = (User | CompanyProfile | CourierProfile) & { password?: string };

const MOCK_ADMIN: MockUser = {
  id: 'admin-1',
  name: 'Administrador Sistema',
  email: 'admin@rotacerta.com',
  username: 'admin',
  role: 'ADMIN',
  avatarUrl: 'https://picsum.photos/200',
  password: '123456'
};

const MOCK_COMPANY: MockUser = {
  id: 'comp-1',
  name: 'Burger Kingo',
  email: 'loja@rotacerta.com',
  username: 'bk_matriz',
  role: 'COMPANY',
  storeName: 'Burger Kingo - Matriz',
  address: 'Av. Paulista, 1000, SP',
  rating: 4.8,
  avatarUrl: 'https://picsum.photos/201',
  password: '123456'
};

const MOCK_COURIER_ACTIVE: MockUser = {
  id: 'cour-1',
  name: 'João Motoboy',
  email: 'joao@rotacerta.com',
  username: 'joao_moto',
  role: 'COURIER',
  cpf: '123.456.789-00',
  vehiclePlate: 'ABC-1234',
  isOnline: true,
  subscriptionStatus: 'ACTIVE',
  subscriptionPlan: 'MENSAL',
  balance: 150.50,
  rating: 4.9,
  avatarUrl: 'https://picsum.photos/202',
  password: '123456'
};

const MOCK_COURIER_EXPIRED: MockUser = {
  id: 'cour-2',
  name: 'Pedro Sem Plano',
  email: 'pedro@rotacerta.com',
  username: 'pedro_moto',
  role: 'COURIER',
  cpf: '987.654.321-00',
  vehiclePlate: 'XYZ-9999',
  isOnline: true,
  subscriptionStatus: 'INACTIVE',
  balance: 0,
  rating: 5.0,
  avatarUrl: 'https://picsum.photos/203',
  password: '123456'
};

const CATEGORIES: Category[] = [
  { id: 'cat-1', companyId: 'comp-1', name: 'Burgers' },
  { id: 'cat-2', companyId: 'comp-1', name: 'Bebidas' },
  { id: 'cat-3', companyId: 'comp-1', name: 'Combos' },
];

const PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    companyId: 'comp-1',
    categoryId: 'cat-1',
    name: 'X-Bacon Supremo',
    description: 'Pão brioche, 2 blends de 180g, muito bacon e cheddar.',
    price: 35.90,
    imageUrl: 'https://picsum.photos/300/200',
    prepTimeMinutes: 15,
    isActive: true
  },
  {
    id: 'prod-2',
    companyId: 'comp-1',
    categoryId: 'cat-1',
    name: 'Veggie Burger',
    description: 'Pão australiano, burger de grão de bico, salada.',
    price: 28.50,
    imageUrl: 'https://picsum.photos/301/200',
    prepTimeMinutes: 12,
    isActive: true
  },
  {
    id: 'prod-3',
    companyId: 'comp-1',
    categoryId: 'cat-2',
    name: 'Refrigerante Lata',
    description: 'Coca-cola, Guaraná ou Sprite.',
    price: 6.00,
    imageUrl: 'https://picsum.photos/302/200',
    prepTimeMinutes: 2,
    isActive: true
  },
  {
    id: 'prod-4',
    companyId: 'comp-1',
    categoryId: 'cat-3',
    name: 'Combo Casal',
    description: '2 X-Bacon + 2 Batatas + 1 Refri 2L',
    price: 85.00,
    imageUrl: 'https://picsum.photos/303/200',
    prepTimeMinutes: 20,
    isActive: true
  }
];

const ORDERS: Order[] = [
  {
    id: 'ord-101',
    companyId: 'comp-1',
    companyName: 'Burger Kingo - Matriz',
    status: 'NOVO',
    items: [{ productId: 'prod-1', productName: 'X-Bacon Supremo', quantity: 1, unitPrice: 35.90 }],
    totalValue: 35.90,
    deliveryFee: 7.50,
    distanceKm: 3.2,
    pickupAddress: 'Av. Paulista, 1000, SP',
    deliveryAddress: 'Rua Augusta, 500, SP',
    customerName: 'Cliente Teste',
    createdAt: new Date()
  },
  {
    id: 'ord-102',
    companyId: 'comp-1',
    companyName: 'Burger Kingo - Matriz',
    courierId: 'cour-1',
    courierName: 'João Motoboy',
    status: 'ROTA',
    items: [{ productId: 'prod-4', productName: 'Combo Casal', quantity: 1, unitPrice: 85.00 }],
    totalValue: 85.00,
    deliveryFee: 12.00,
    distanceKm: 5.5,
    pickupAddress: 'Av. Paulista, 1000, SP',
    deliveryAddress: 'Rua Vergueiro, 2000, SP',
    customerName: 'Maria Silva',
    createdAt: new Date(Date.now() - 3600000)
  }
] ;

// --- SERVICE CLASS ---

class MockService {
  private users: MockUser[] = [MOCK_ADMIN, MOCK_COMPANY, MOCK_COURIER_ACTIVE, MOCK_COURIER_EXPIRED];
  private products: Product[] = PRODUCTS;
  private categories: Category[] = CATEGORIES;
  private orders: Order[] = ORDERS;

  // AUTH
  login(identifier: string, password?: string): User | null {
    // Check both email and username
    const user = this.users.find(u => u.email === identifier || u.username === identifier);
    if (!user) return null;
    
    // Simple password check (Mock)
    if (user.password && user.password !== password) {
        return null; 
    }
    
    return user;
  }

  register(name: string, email: string, password: string, role: Role): User {
    const newUserBase = {
      id: `user-${Date.now()}`,
      name,
      email,
      username: email.split('@')[0], // Default username from email
      role,
      password, // Storing password for mock login
      avatarUrl: `https://ui-avatars.com/api/?name=${name}&background=random`
    };

    let newUser: MockUser = newUserBase;

    if (role === 'COMPANY') {
      newUser = {
        ...newUserBase,
        storeName: name, // Default store name to user name
        address: 'Endereço não informado',
        rating: 5.0
      } as CompanyProfile & { password?: string };
    } else if (role === 'COURIER') {
      newUser = {
        ...newUserBase,
        cpf: '000.000.000-00',
        vehiclePlate: 'AAA-0000',
        isOnline: true,
        subscriptionStatus: 'ACTIVE', // Giving active status for demo
        subscriptionPlan: 'MENSAL',
        balance: 0,
        rating: 5.0
      } as CourierProfile & { password?: string };
    }

    this.users.push(newUser);
    return newUser;
  }

  // PRODUCTS
  getProducts(companyId: string): Product[] {
    return this.products.filter(p => p.companyId === companyId);
  }

  saveProduct(product: Product): void {
    const idx = this.products.findIndex(p => p.id === product.id);
    if (idx >= 0) {
      this.products[idx] = product;
    } else {
      this.products.push({ ...product, id: `prod-${Date.now()}` });
    }
  }

  toggleProductStatus(productId: string): void {
    const p = this.products.find(x => x.id === productId);
    if (p) p.isActive = !p.isActive;
  }

  // CATEGORIES
  getCategories(companyId: string): Category[] {
    return this.categories.filter(c => c.companyId === companyId);
  }

  // ORDERS
  createOrder(order: Omit<Order, 'id' | 'createdAt' | 'status'>): Order {
    const newOrder: Order = {
      ...order,
      id: `ord-${Date.now()}`,
      status: 'NOVO',
      createdAt: new Date()
    };
    this.orders.unshift(newOrder); // Add to top
    return newOrder;
  }

  getOrdersForCompany(companyId: string): Order[] {
    return this.orders.filter(o => o.companyId === companyId);
  }

  getAvailableOrdersForCourier(lat: number, lng: number): Order[] {
    // Mock: return all 'NOVO' orders
    return this.orders.filter(o => o.status === 'NOVO');
  }

  getMyDeliveries(courierId: string): Order[] {
    return this.orders.filter(o => o.courierId === courierId && o.status !== 'ENTREGUE');
  }
  
  getHistory(courierId: string): Order[] {
    return this.orders.filter(o => o.courierId === courierId && o.status === 'ENTREGUE');
  }

  updateOrderStatus(orderId: string, status: OrderStatus, courierId?: string): Order | undefined {
    const order = this.orders.find(o => o.id === orderId);
    if (order) {
      // Validate transitions
      if (status === 'ACEITO' && order.status === 'NOVO') {
        order.status = status;
        order.courierId = courierId;
        // Mock finding courier name
        const courier = this.users.find(u => u.id === courierId);
        order.courierName = courier?.name;
      } else if (order.courierId === courierId) {
         order.status = status;
      }
    }
    return order;
  }

  // COURIER SUBSCRIPTION
  renewSubscription(courierId: string): void {
    const user = this.users.find(u => u.id === courierId) as CourierProfile;
    if (user) {
      user.subscriptionStatus = 'ACTIVE';
      user.subscriptionPlan = 'MENSAL';
    }
  }

  // ADMIN
  getMetrics(): DashboardMetrics {
    return {
      totalOrders: this.orders.length,
      activeCouriers: this.users.filter(u => u.role === 'COURIER' && (u as CourierProfile).isOnline).length,
      activeCompanies: this.users.filter(u => u.role === 'COMPANY').length,
      revenue: this.orders.reduce((acc, curr) => acc + curr.totalValue, 0)
    };
  }
  
  getUsers() {
    return this.users;
  }
}

export const api = new MockService();
