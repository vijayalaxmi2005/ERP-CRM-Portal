import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  Package,
  Warehouse,
  ArrowLeftRight,
  FileText,
  Receipt,
  PhoneCall,
  BarChart3,
  Settings,
  UserCog,
  LogOut,
  ChevronLeft,
  Boxes,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useTheme } from '@/lib/theme';
import { canAccess, roleLabels } from '@/lib/permissions';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  page: string;
}

const navItems: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, page: 'dashboard' },
  { to: '/customers', label: 'Customers', icon: Users, page: 'customers' },
  { to: '/products', label: 'Products', icon: Package, page: 'products' },
  { to: '/inventory', label: 'Inventory', icon: Warehouse, page: 'inventory' },
  { to: '/movements', label: 'Stock Movement', icon: ArrowLeftRight, page: 'movements' },
  { to: '/challans', label: 'Sales Challans', icon: FileText, page: 'challans' },
  { to: '/invoices', label: 'Invoices', icon: Receipt, page: 'invoices' },
  { to: '/followups', label: 'CRM Follow Ups', icon: PhoneCall, page: 'followups' },
  { to: '/reports', label: 'Reports', icon: BarChart3, page: 'reports' },
  { to: '/settings', label: 'Settings', icon: Settings, page: 'settings' },
  { to: '/users', label: 'Users', icon: UserCog, page: 'users' },
];

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
}

export function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }: SidebarProps) {
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const location = useLocation();

  if (!user) return null;
  const items = navItems.filter((n) => canAccess(user.role, n.page));

  return (
    <>
      {mobileOpen && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setMobileOpen(false)} />}
      <AnimatePresence>
        <motion.aside
          initial={false}
          animate={{ width: collapsed ? 80 : 264 }}
          className={cn(
            'fixed lg:relative z-40 h-full sidebar-gradient text-white flex flex-col transition-all duration-300',
            mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          )}
        >
          <div className="flex items-center gap-3 px-5 py-5 h-16 border-b border-white/10">
            <div className="grid place-items-center w-10 h-10 rounded-xl gradient-primary shrink-0">
              <Boxes className="w-6 h-6 text-white" />
            </div>
            {!collapsed && (
              <div className="overflow-hidden">
                <p className="font-bold text-lg leading-tight">NexusERP</p>
                <p className="text-xs text-white/60">Distribution Suite</p>
              </div>
            )}
          </div>

          <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
            {items.map((item) => {
              const active = location.pathname === item.to || (item.to !== '/' && location.pathname.startsWith(item.to));
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group relative',
                    active ? 'gradient-primary text-white shadow-lg' : 'text-white/70 hover:text-white hover:bg-white/10'
                  )}
                >
                  <item.icon className="w-5 h-5 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                  {collapsed && (
                    <span className="absolute left-full ml-2 px-2 py-1 rounded-md bg-black/80 text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition">
                      {item.label}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          <div className="border-t border-white/10 p-3">
            <div className={cn('flex items-center gap-3 rounded-lg p-2', !collapsed && 'bg-white/5')}>
              <div className="w-9 h-9 rounded-full gradient-primary grid place-items-center text-sm font-semibold shrink-0">
                {user.name.charAt(0)}
              </div>
              {!collapsed && (
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{user.name}</p>
                  <p className="text-xs text-white/50 truncate">{roleLabels[user.role]}</p>
                </div>
              )}
              {!collapsed && (
                <Button size="icon" variant="ghost" className="text-white/70 hover:text-white hover:bg-white/10" onClick={logout}>
                  <LogOut className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 rounded-full bg-white dark:bg-slate-800 shadow-md items-center justify-center text-slate-600 dark:text-slate-300 hover:scale-110 transition"
          >
            <ChevronLeft className={cn('w-4 h-4 transition-transform', collapsed && 'rotate-180')} />
          </button>
        </motion.aside>
      </AnimatePresence>
    </>
  );
}
