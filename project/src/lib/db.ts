import { seedUsers, seedCustomers, seedProducts, seedStockMovements, seedChallans, seedInvoices, seedFollowUps, seedActivities, seedSettings } from './seed';
import type { User, Customer, Product, StockMovement, SalesChallan, Invoice, FollowUp, Activity, Settings } from './types';

const PREFIX = 'erp_';

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, value: T) {
  localStorage.setItem(PREFIX + key, JSON.stringify(value));
}

export function initDB() {
  if (!localStorage.getItem(PREFIX + 'users')) save('users', seedUsers);
  if (!localStorage.getItem(PREFIX + 'customers')) save('customers', seedCustomers);
  if (!localStorage.getItem(PREFIX + 'products')) save('products', seedProducts);
  if (!localStorage.getItem(PREFIX + 'movements')) save('movements', seedStockMovements);
  if (!localStorage.getItem(PREFIX + 'challans')) save('challans', seedChallans);
  if (!localStorage.getItem(PREFIX + 'invoices')) save('invoices', seedInvoices);
  if (!localStorage.getItem(PREFIX + 'followups')) save('followups', seedFollowUps);
  if (!localStorage.getItem(PREFIX + 'activities')) save('activities', seedActivities);
  if (!localStorage.getItem(PREFIX + 'settings')) save('settings', seedSettings);
}

export function resetDB() {
  save('users', seedUsers);
  save('customers', seedCustomers);
  save('products', seedProducts);
  save('movements', seedStockMovements);
  save('challans', seedChallans);
  save('invoices', seedInvoices);
  save('followups', seedFollowUps);
  save('activities', seedActivities);
  save('settings', seedSettings);
}

function uid(prefix: string) {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export const db = {
  users: {
    list: () => load<User[]>('users', seedUsers),
    byEmail: (email: string) => load<User[]>('users', seedUsers).find((u) => u.email.toLowerCase() === email.toLowerCase()),
    byId: (id: string) => load<User[]>('users', seedUsers).find((u) => u.id === id),
    create: (u: Omit<User, 'id' | 'createdAt'>) => {
      const users = load<User[]>('users', seedUsers);
      const nu: User = { ...u, id: uid('u'), createdAt: new Date().toISOString() };
      users.push(nu);
      save('users', users);
      return nu;
    },
    update: (id: string, patch: Partial<User>) => {
      const users = load<User[]>('users', seedUsers);
      const i = users.findIndex((u) => u.id === id);
      if (i >= 0) {
        users[i] = { ...users[i], ...patch };
        save('users', users);
        return users[i];
      }
      return null;
    },
    delete: (id: string) => {
      const users = load<User[]>('users', seedUsers).filter((u) => u.id !== id);
      save('users', users);
    },
  },
  customers: {
    list: () => load<Customer[]>('customers', seedCustomers),
    byId: (id: string) => load<Customer[]>('customers', seedCustomers).find((c) => c.id === id),
    create: (c: Omit<Customer, 'id' | 'createdAt'>) => {
      const arr = load<Customer[]>('customers', seedCustomers);
      const nc: Customer = { ...c, id: uid('c'), createdAt: new Date().toISOString() };
      arr.push(nc);
      save('customers', arr);
      addActivity('customer', `New customer added: ${nc.businessName}`, 'Sales');
      return nc;
    },
    update: (id: string, patch: Partial<Customer>) => {
      const arr = load<Customer[]>('customers', seedCustomers);
      const i = arr.findIndex((c) => c.id === id);
      if (i >= 0) {
        arr[i] = { ...arr[i], ...patch };
        save('customers', arr);
        return arr[i];
      }
      return null;
    },
    delete: (id: string) => {
      const arr = load<Customer[]>('customers', seedCustomers).filter((c) => c.id !== id);
      save('customers', arr);
    },
  },
  products: {
    list: () => load<Product[]>('products', seedProducts),
    byId: (id: string) => load<Product[]>('products', seedProducts).find((p) => p.id === id),
    create: (p: Omit<Product, 'id' | 'createdAt'>) => {
      const arr = load<Product[]>('products', seedProducts);
      const np: Product = { ...p, id: uid('p'), createdAt: new Date().toISOString() };
      arr.push(np);
      save('products', arr);
      addActivity('product', `New product added: ${np.name}`, 'Admin');
      return np;
    },
    update: (id: string, patch: Partial<Product>) => {
      const arr = load<Product[]>('products', seedProducts);
      const i = arr.findIndex((p) => p.id === id);
      if (i >= 0) {
        arr[i] = { ...arr[i], ...patch };
        save('products', arr);
        return arr[i];
      }
      return null;
    },
    delete: (id: string) => {
      const arr = load<Product[]>('products', seedProducts).filter((p) => p.id !== id);
      save('products', arr);
    },
    adjustStock: (id: string, delta: number) => {
      const arr = load<Product[]>('products', seedProducts);
      const i = arr.findIndex((p) => p.id === id);
      if (i >= 0) {
        arr[i].stock = Math.max(0, arr[i].stock + delta);
        save('products', arr);
        return arr[i];
      }
      return null;
    },
  },
  movements: {
    list: () => load<StockMovement[]>('movements', seedStockMovements),
    create: (m: Omit<StockMovement, 'id' | 'createdAt'>) => {
      const arr = load<StockMovement[]>('movements', seedStockMovements);
      const nm: StockMovement = { ...m, id: uid('m'), createdAt: new Date().toISOString() };
      arr.unshift(nm);
      save('movements', arr);
      const delta = m.type === 'in' ? m.quantity : -m.quantity;
      db.products.adjustStock(m.productId, delta);
      addActivity('stock', `Stock ${m.type.toUpperCase()}: ${m.quantity} units of ${m.productName}`, m.createdBy);
      return nm;
    },
  },
  challans: {
    list: () => load<SalesChallan[]>('challans', seedChallans),
    byId: (id: string) => load<SalesChallan[]>('challans', seedChallans).find((c) => c.id === id),
    nextNumber: () => {
      const arr = load<SalesChallan[]>('challans', seedChallans);
      const n = arr.length + 1;
      return `CH-2025-${String(n).padStart(4, '0')}`;
    },
    create: (c: Omit<SalesChallan, 'id' | 'createdAt'>) => {
      const arr = load<SalesChallan[]>('challans', seedChallans);
      const nc: SalesChallan = { ...c, id: uid('ch'), createdAt: new Date().toISOString() };
      arr.unshift(nc);
      save('challans', arr);
      addActivity('challan', `Challan ${nc.number} ${nc.status === 'draft' ? 'saved as draft' : 'created'} for ${nc.customerName}`, nc.createdBy);
      return nc;
    },
    update: (id: string, patch: Partial<SalesChallan>) => {
      const arr = load<SalesChallan[]>('challans', seedChallans);
      const i = arr.findIndex((c) => c.id === id);
      if (i >= 0) {
        arr[i] = { ...arr[i], ...patch };
        save('challans', arr);
        return arr[i];
      }
      return null;
    },
    confirm: (id: string) => {
      const arr = load<SalesChallan[]>('challans', seedChallans);
      const i = arr.findIndex((c) => c.id === id);
      if (i < 0) return null;
      const ch = arr[i];
      if (ch.status !== 'draft') return ch;
      const products = db.products.list();
      for (const item of ch.items) {
        const p = products.find((pp) => pp.id === item.productId);
        if (p && p.stock < item.quantity) {
          throw new Error(`Insufficient stock for ${item.productName}. Available: ${p.stock}, Required: ${item.quantity}`);
        }
      }
      for (const item of ch.items) {
        db.products.adjustStock(item.productId, -item.quantity);
        const moves = load<StockMovement[]>('movements', seedStockMovements);
        moves.unshift({
          id: uid('m'),
          productId: item.productId,
          productName: item.productName,
          type: 'out',
          quantity: item.quantity,
          reason: `Challan ${ch.number}`,
          createdAt: new Date().toISOString(),
          createdBy: ch.createdBy,
        });
        save('movements', moves);
      }
      arr[i] = { ...ch, status: 'confirmed', confirmedAt: new Date().toISOString() };
      save('challans', arr);
      addActivity('challan', `Challan ${ch.number} confirmed for ${ch.customerName}`, ch.createdBy);
      return arr[i];
    },
    cancel: (id: string) => {
      const arr = load<SalesChallan[]>('challans', seedChallans);
      const i = arr.findIndex((c) => c.id === id);
      if (i >= 0) {
        arr[i] = { ...arr[i], status: 'cancelled' };
        save('challans', arr);
        return arr[i];
      }
      return null;
    },
    delete: (id: string) => {
      const arr = load<SalesChallan[]>('challans', seedChallans).filter((c) => c.id !== id);
      save('challans', arr);
    },
  },
  invoices: {
    list: () => load<Invoice[]>('invoices', seedInvoices),
    byId: (id: string) => load<Invoice[]>('invoices', seedInvoices).find((i) => i.id === id),
    nextNumber: () => {
      const arr = load<Invoice[]>('invoices', seedInvoices);
      return `INV-2025-${String(arr.length + 1).padStart(4, '0')}`;
    },
    create: (i: Omit<Invoice, 'id' | 'createdAt'>) => {
      const arr = load<Invoice[]>('invoices', seedInvoices);
      const ni: Invoice = { ...i, id: uid('inv'), createdAt: new Date().toISOString() };
      arr.unshift(ni);
      save('invoices', arr);
      addActivity('invoice', `Invoice ${ni.number} generated for ${ni.customerName}`, 'Accounts');
      return ni;
    },
    markPaid: (id: string) => {
      const arr = load<Invoice[]>('invoices', seedInvoices);
      const i = arr.findIndex((inv) => inv.id === id);
      if (i >= 0) {
        arr[i].paid = true;
        save('invoices', arr);
        addActivity('invoice', `Invoice ${arr[i].number} marked as paid`, 'Accounts');
        return arr[i];
      }
      return null;
    },
  },
  followups: {
    list: () => load<FollowUp[]>('followups', seedFollowUps),
    create: (f: Omit<FollowUp, 'id' | 'createdAt'>) => {
      const arr = load<FollowUp[]>('followups', seedFollowUps);
      const nf: FollowUp = { ...f, id: uid('fu'), createdAt: new Date().toISOString() };
      arr.unshift(nf);
      save('followups', arr);
      addActivity('followup', `Follow-up scheduled with ${f.customerName} on ${f.date}`, f.createdBy);
      return nf;
    },
    byCustomer: (cid: string) => load<FollowUp[]>('followups', seedFollowUps).filter((f) => f.customerId === cid),
  },
  activities: {
    list: () => load<Activity[]>('activities', seedActivities),
  },
  settings: {
    get: () => load<Settings>('settings', seedSettings),
    update: (patch: Partial<Settings>) => {
      const s = load<Settings>('settings', seedSettings);
      const ns = { ...s, ...patch };
      save('settings', ns);
      return ns;
    },
  },
};

function addActivity(type: string, message: string, user: string) {
  const arr = load<Activity[]>('activities', seedActivities);
  arr.unshift({ id: uid('a'), type, message, user, createdAt: new Date().toISOString() });
  save('activities', arr.slice(0, 50));
}
