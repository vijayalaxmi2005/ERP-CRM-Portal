import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Users, Package, Warehouse, DollarSign, FileText, TrendingUp, AlertTriangle, Activity as ActivityIcon,
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { db } from '@/lib/db';
import { formatCurrency, timeAgo } from '@/lib/format';
import { useAuth } from '@/lib/auth';
import { StatCard } from '@/components/shared/StatCard';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export function DashboardPage() {
  const { user } = useAuth();
  const customers = db.customers.list();
  const products = db.products.list();
  const challans = db.challans.list();
  const invoices = db.invoices.list();
  const activities = db.activities.list();
  const movements = db.movements.list();

  const lowStock = products.filter((p) => p.stock <= p.minStock);
  const inventoryValue = products.reduce((s, p) => s + p.stock * p.price, 0);
  const revenue = invoices.reduce((s, i) => s + i.grandTotal, 0);
  const todaysChallans = challans.filter((c) => new Date(c.createdAt).toDateString() === new Date().toDateString());
  const pendingChallans = challans.filter((c) => c.status === 'draft');

  const monthlySales = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
    return months.map((m, i) => ({
      month: m,
      sales: Math.round(40000 + Math.random() * 60000 + i * 8000),
      target: 80000,
    }));
  }, []);

  const inventoryData = useMemo(() => {
    const cats: Record<string, number> = {};
    products.forEach((p) => { cats[p.category] = (cats[p.category] || 0) + p.stock; });
    return Object.entries(cats).map(([name, value]) => ({ name, value }));
  }, [products]);

  const customerGrowth = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
    return months.map((m, i) => ({ month: m, customers: 5 + i * 3 + Math.floor(Math.random() * 4) }));
  }, []);

  const recentCustomers = [...customers].slice(-5).reverse();

  const PIE_COLORS = ['hsl(221 83% 53%)', 'hsl(199 89% 48%)', 'hsl(142 71% 45%)', 'hsl(38 92% 50%)', 'hsl(280 65% 60%)', 'hsl(0 72% 51%)'];

  return (
    <div>
      <PageHeader title={`Welcome back, ${user?.name.split(' ')[0]}!`} description="Here's what's happening across your distribution operations today." />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Total Customers" value={customers.length} icon={Users} gradient="from-blue-500 to-cyan-500" trend={{ value: '12% this month', up: true }} delay={0} />
        <StatCard title="Total Products" value={products.length} icon={Package} gradient="from-violet-500 to-purple-500" delay={0.05} />
        <StatCard title="Current Stock" value={products.reduce((s, p) => s + p.stock, 0)} icon={Warehouse} gradient="from-amber-500 to-orange-500" delay={0.1} />
        <StatCard title="Today's Sales" value={todaysChallans.length} icon={TrendingUp} gradient="from-emerald-500 to-teal-500" delay={0.15} />
        <StatCard title="Pending Challans" value={pendingChallans.length} icon={FileText} gradient="from-rose-500 to-red-500" delay={0.2} />
        <StatCard title="Revenue" value={formatCurrency(revenue)} icon={DollarSign} gradient="from-green-500 to-emerald-500" trend={{ value: '8.2%', up: true }} delay={0.25} />
        <StatCard title="Inventory Value" value={formatCurrency(inventoryValue)} icon={Warehouse} gradient="from-indigo-500 to-blue-500" delay={0.3} />
        <StatCard title="Low Stock Alerts" value={lowStock.length} icon={AlertTriangle} gradient="from-red-500 to-rose-500" delay={0.35} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Monthly Sales</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={monthlySales}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(221 83% 53%)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="hsl(221 83% 53%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
                <Area type="monotone" dataKey="sales" stroke="hsl(221 83% 53%)" strokeWidth={2} fill="url(#salesGrad)" />
                <Line type="monotone" dataKey="target" stroke="hsl(38 92% 50%)" strokeDasharray="5 5" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Inventory Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={inventoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={2}>
                  {inventoryData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Customer Growth</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={customerGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
                <Line type="monotone" dataKey="customers" stroke="hsl(142 71% 45%)" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Activities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-[240px] overflow-y-auto">
              {activities.slice(0, 6).map((a) => (
                <div key={a.id} className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 grid place-items-center shrink-0">
                    <ActivityIcon className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm leading-snug">{a.message}</p>
                    <p className="text-xs text-muted-foreground">{timeAgo(a.createdAt)} · {a.user}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Customers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {recentCustomers.map((c) => (
                <div key={c.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition">
                  <div className="w-9 h-9 rounded-full gradient-primary grid place-items-center text-sm font-semibold text-white">
                    {c.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{c.businessName}</p>
                    <p className="text-xs text-muted-foreground truncate">{c.city} · {c.type}</p>
                  </div>
                  <Badge variant={c.status === 'active' ? 'default' : c.status === 'lead' ? 'secondary' : 'outline'} className="capitalize">{c.status}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Low Stock Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            {lowStock.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">All products are well stocked.</p>
            ) : (
              <div className="space-y-2 max-h-[260px] overflow-y-auto">
                {lowStock.slice(0, 8).map((p) => (
                  <div key={p.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition">
                    <div className="w-8 h-8 rounded-lg bg-red-500/15 grid place-items-center shrink-0">
                      <AlertTriangle className="w-4 h-4 text-red-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.sku} · {p.warehouse}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-red-600 dark:text-red-400">{p.stock}</p>
                      <p className="text-xs text-muted-foreground">min {p.minStock}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
