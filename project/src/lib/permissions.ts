import type { Role } from './types';

export const rolePermissions: Record<Role, string[]> = {
  admin: ['dashboard', 'customers', 'products', 'inventory', 'movements', 'challans', 'invoices', 'followups', 'reports', 'settings', 'users'],
  sales: ['dashboard', 'customers', 'products', 'challans', 'followups', 'reports'],
  warehouse: ['dashboard', 'products', 'inventory', 'movements', 'reports'],
  accounts: ['dashboard', 'invoices', 'reports'],
};

export const roleLabels: Record<Role, string> = {
  admin: 'Administrator',
  sales: 'Sales Executive',
  warehouse: 'Warehouse Manager',
  accounts: 'Accounts Executive',
};

export const roleColors: Record<Role, string> = {
  admin: 'bg-red-500/15 text-red-600 dark:text-red-400',
  sales: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  warehouse: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  accounts: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
};

export function canAccess(role: Role, page: string): boolean {
  return rolePermissions[role].includes(page);
}
