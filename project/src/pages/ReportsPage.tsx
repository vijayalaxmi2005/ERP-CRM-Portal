import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Download, FileText, TrendingUp, Users, Package, DollarSign, Warehouse } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/lib/db';
import { formatCurrency, exportCSV, printHTML } from '@/lib/format';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

type ReportType = 'sales' | 'customer' | 'inventory' | 'revenue' | 'stock';

export function ReportsPage() {
  const [active, setActive] = useState<ReportType>('sales');

  const customers = db.customers.list();
  const products = db.products.list();
  const challans = db.challans.list();
  const invoices = db.invoices.list();

  const salesData = useMemo(() => {
    const byMonth: Record<string, number> = {};
    challans.forEach((c) => {
      const m = new Date(c.createdAt).toLocaleDateString('en-IN', { month: 'short' });
      byMonth[m] = (byMonth[m] || 0) + c.grandTotal;
    });
    return Object.entries(byMonth).map(([month, value]) => ({ month, value: Math.round(value) }));
  }, [challans]);

  const reports: { key: ReportType; label: string; icon: typeof FileText; color: string }[] = [
    { key: 'sales', label: 'Sales Report', icon: TrendingUp, color: 'from-blue-500 to-cyan-500' },
    { key: 'customer', label: 'Customer Report', icon: Users, color: 'from-violet-500 to-purple-500' },
    { key: 'inventory', label: 'Inventory Report', icon: Package, color: 'from-amber-500 to-orange-500' },
    { key: 'revenue', label: 'Revenue Report', icon: DollarSign, color: 'from-emerald-500 to-teal-500' },
    { key: 'stock', label: 'Stock Report', icon: Warehouse, color: 'from-rose-500 to-red-500' },
  ];

  const downloadCSV = () => {
    switch (active) {
      case 'sales':
        exportCSV('sales_report.csv', ['Challan', 'Customer', 'Status', 'Total', 'Date'], challans.map((c) => [c.number, c.customerName, c.status, c.grandTotal, c.createdAt]));
        break;
      case 'customer':
        exportCSV('customer_report.csv', ['Name', 'Business', 'Type', 'Status', 'City'], customers.map((c) => [c.name, c.businessName, c.type, c.status, c.city]));
        break;
      case 'inventory':
        exportCSV('inventory_report.csv', ['Product', 'SKU', 'Category', 'Stock', 'Value'], products.map((p) => [p.name, p.sku, p.category, p.stock, p.stock * p.price]));
        break;
      case 'revenue':
        exportCSV('revenue_report.csv', ['Invoice', 'Customer', 'Total', 'Paid', 'Date'], invoices.map((i) => [i.number, i.customerName, i.grandTotal, i.paid ? 'Yes' : 'No', i.createdAt]));
        break;
      case 'stock':
        exportCSV('stock_report.csv', ['Product', 'Stock', 'Min Stock', 'Status'], products.map((p) => [p.name, p.stock, p.minStock, p.stock <= p.minStock ? 'Low' : 'OK']));
        break;
    }
    toast.success('Report exported to CSV');
  };

  const downloadPDF = () => {
    const settings = db.settings.get();
    let title = '';
    let rows = '';
    let headers = '';
    switch (active) {
      case 'sales':
        title = 'Sales Report';
        headers = '<th>Challan</th><th>Customer</th><th>Status</th><th>Total</th><th>Date</th>';
        rows = challans.map((c) => `<tr><td>${c.number}</td><td>${c.customerName}</td><td>${c.status}</td><td>${formatCurrency(c.grandTotal)}</td><td>${new Date(c.createdAt).toLocaleDateString()}</td></tr>`).join('');
        break;
      case 'customer':
        title = 'Customer Report';
        headers = '<th>Name</th><th>Business</th><th>Type</th><th>Status</th><th>City</th>';
        rows = customers.map((c) => `<tr><td>${c.name}</td><td>${c.businessName}</td><td>${c.type}</td><td>${c.status}</td><td>${c.city}</td></tr>`).join('');
        break;
      case 'inventory':
        title = 'Inventory Report';
        headers = '<th>Product</th><th>SKU</th><th>Category</th><th>Stock</th><th>Value</th>';
        rows = products.map((p) => `<tr><td>${p.name}</td><td>${p.sku}</td><td>${p.category}</td><td>${p.stock}</td><td>${formatCurrency(p.stock * p.price)}</td></tr>`).join('');
        break;
      case 'revenue':
        title = 'Revenue Report';
        headers = '<th>Invoice</th><th>Customer</th><th>Total</th><th>Paid</th><th>Date</th>';
        rows = invoices.map((i) => `<tr><td>${i.number}</td><td>${i.customerName}</td><td>${formatCurrency(i.grandTotal)}</td><td>${i.paid ? 'Yes' : 'No'}</td><td>${new Date(i.createdAt).toLocaleDateString()}</td></tr>`).join('');
        break;
      case 'stock':
        title = 'Stock Report';
        headers = '<th>Product</th><th>Stock</th><th>Min Stock</th><th>Status</th>';
        rows = products.map((p) => `<tr><td>${p.name}</td><td>${p.stock}</td><td>${p.minStock}</td><td>${p.stock <= p.minStock ? 'Low' : 'OK'}</td></tr>`).join('');
        break;
    }
    const html = `<!DOCTYPE html><html><head><title>${title}</title><style>
      body{font-family:Arial,sans-serif;padding:40px}
      h1{color:#3b82f6;border-bottom:3px solid #3b82f6;padding-bottom:10px}
      .meta{color:#64748b;margin-bottom:20px}
      table{width:100%;border-collapse:collapse}
      th{background:#3b82f6;color:#fff;padding:10px;text-align:left}
      td{padding:10px;border-bottom:1px solid #e2e8f0}
      .footer{margin-top:30px;text-align:center;color:#94a3b8;font-size:12px}
    </style></head><body>
      <h1>${title}</h1>
      <div class="meta">${settings.companyName} · Generated on ${new Date().toLocaleString('en-IN')}</div>
      <table><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table>
      <div class="footer">${settings.companyName} · ERP + CRM Suite</div>
    </body></html>`;
    printHTML(html);
    toast.success('Report exported to PDF');
  };

  return (
    <div>
      <PageHeader title="Reports" description="Generate and export business reports">
        <Button variant="outline" onClick={downloadCSV}><Download className="w-4 h-4 mr-2" />Excel / CSV</Button>
        <Button onClick={downloadPDF}><FileText className="w-4 h-4 mr-2" />PDF</Button>
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
        {reports.map((r) => (
          <button key={r.key} onClick={() => setActive(r.key)}>
            <Card className={`cursor-pointer transition hover:shadow-md ${active === r.key ? 'ring-2 ring-primary' : ''}`}>
              <CardContent className="p-4 text-center">
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${r.color} grid place-items-center text-white mx-auto mb-2`}>
                  <r.icon className="w-5 h-5" />
                </div>
                <p className="text-sm font-medium">{r.label}</p>
              </CardContent>
            </Card>
          </button>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base capitalize">{reports.find((r) => r.key === active)?.label}</CardTitle></CardHeader>
        <CardContent>
          {active === 'sales' && (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
                <Bar dataKey="value" fill="hsl(221 83% 53%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
          {active === 'customer' && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Metric label="Total Customers" value={String(customers.length)} />
              <Metric label="Active" value={String(customers.filter((c) => c.status === 'active').length)} />
              <Metric label="Leads" value={String(customers.filter((c) => c.status === 'lead').length)} />
              <Metric label="Distributors" value={String(customers.filter((c) => c.type === 'distributor').length)} />
            </div>
          )}
          {active === 'inventory' && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Metric label="Total Products" value={String(products.length)} />
              <Metric label="Total Stock" value={String(products.reduce((s, p) => s + p.stock, 0))} />
              <Metric label="Inventory Value" value={formatCurrency(products.reduce((s, p) => s + p.stock * p.price, 0))} />
              <Metric label="Low Stock Items" value={String(products.filter((p) => p.stock <= p.minStock).length)} />
            </div>
          )}
          {active === 'revenue' && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Metric label="Total Revenue" value={formatCurrency(invoices.reduce((s, i) => s + i.grandTotal, 0))} />
              <Metric label="Collected" value={formatCurrency(invoices.filter((i) => i.paid).reduce((s, i) => s + i.grandTotal, 0))} />
              <Metric label="Outstanding" value={formatCurrency(invoices.filter((i) => !i.paid).reduce((s, i) => s + i.grandTotal, 0))} />
              <Metric label="Total Invoices" value={String(invoices.length)} />
            </div>
          )}
          {active === 'stock' && (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={products.slice(0, 10).map((p) => ({ name: p.name.slice(0, 15), stock: p.stock, min: p.minStock }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={10} angle={-20} textAnchor="end" height={70} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
                <Bar dataKey="stock" fill="hsl(199 89% 48%)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="min" fill="hsl(38 92% 50%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Card>
        <CardContent className="p-4">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}
