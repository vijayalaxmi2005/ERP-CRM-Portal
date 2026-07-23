export type Role = 'admin' | 'sales' | 'warehouse' | 'accounts';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  avatar?: string;
  active: boolean;
  createdAt: string;
}

export type CustomerType = 'retail' | 'wholesale' | 'distributor';
export type CustomerStatus = 'lead' | 'active' | 'inactive';

export interface Customer {
  id: string;
  name: string;
  businessName: string;
  phone: string;
  email: string;
  gstNumber: string;
  type: CustomerType;
  address: string;
  city: string;
  status: CustomerStatus;
  followUpDate: string | null;
  notes: string;
  createdAt: string;
  createdBy: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  minStock: number;
  warehouse: string;
  barcode: string;
  description: string;
  image: string;
  createdAt: string;
}

export type MovementType = 'in' | 'out';

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: MovementType;
  quantity: number;
  reason: string;
  createdAt: string;
  createdBy: string;
}

export type ChallanStatus = 'draft' | 'confirmed' | 'cancelled';

export interface ChallanItem {
  productId: string;
  productName: string;
  sku: string;
  price: number;
  quantity: number;
  snapshotPrice: number;
}

export interface SalesChallan {
  id: string;
  number: string;
  customerId: string;
  customerName: string;
  items: ChallanItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  discount: number;
  grandTotal: number;
  status: ChallanStatus;
  notes: string;
  createdAt: string;
  createdBy: string;
  confirmedAt: string | null;
}

export interface Invoice {
  id: string;
  number: string;
  challanId: string;
  challanNumber: string;
  customerId: string;
  customerName: string;
  items: ChallanItem[];
  subtotal: number;
  taxAmount: number;
  discount: number;
  grandTotal: number;
  paid: boolean;
  createdAt: string;
}

export interface FollowUp {
  id: string;
  customerId: string;
  customerName: string;
  date: string;
  note: string;
  outcome: string;
  createdAt: string;
  createdBy: string;
}

export interface Activity {
  id: string;
  type: string;
  message: string;
  createdAt: string;
  user: string;
}

export interface Settings {
  companyName: string;
  companyEmail: string;
  companyPhone: string;
  companyAddress: string;
  gstNumber: string;
  currency: string;
  taxRate: number;
  logo: string;
}
