// User and Authentication Types
export interface User {
  id: string;
  name: string;
  email: string;
  businessName: string;
  businessLogo?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

// Product Types
export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  costPrice: number;
  stock: number;
  lowStockThreshold: number;
  images: string[];
  description: string;
  tags: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductFilters {
  category?: string;
  priceRange?: [number, number];
  stockStatus?: 'all' | 'low' | 'out';
  searchTerm?: string;
}

export interface InventoryState {
  products: Product[];
  loading: boolean;
  error: string | null;
  pagination: {
    currentPage: number;
    pageSize: number;
    total: number;
  };
  filters: ProductFilters;
  sortBy: 'name' | 'price' | 'stock' | 'createdAt';
  sortOrder: 'asc' | 'desc';
}

// Dashboard Types
export interface DashboardMetric {
  label: string;
  value: number;
  change: number;
  changeType: 'increase' | 'decrease';
  icon: string;
}

export interface RevenueData {
  date: string;
  revenue: number;
  orders: number;
}

export interface OrderStatus {
  status: string;
  count: number;
  percentage: number;
}

export interface TopProduct {
  id: string;
  name: string;
  sales: number;
  revenue: number;
}

export interface ActivityLog {
  id: string;
  type: 'product_added' | 'product_updated' | 'product_deleted' | 'order_created' | 'order_shipped';
  description: string;
  timestamp: Date;
  user: string;
}

export interface DashboardState {
  metrics: {
    totalOrders: number;
    revenue: number;
    activeProducts: number;
    pendingDeliveries: number;
  };
  revenueData: RevenueData[];
  orderStatus: OrderStatus[];
  topProducts: TopProduct[];
  activityLogs: ActivityLog[];
  loading: boolean;
  error: string | null;
}

// Form Types
export interface SignupFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  businessName: string;
  businessLogo?: FileList;
  termsAccepted: boolean;
}

export interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface ProductFormData {
  name: string;
  sku: string;
  category: string;
  price: number;
  costPrice: number;
  stock: number;
  lowStockThreshold: number;
  images: File[];
  description: string;
  tags: string[];
  isActive: boolean;
}
