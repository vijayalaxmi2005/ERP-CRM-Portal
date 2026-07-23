import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Warehouse, AlertTriangle, Package, TrendingDown, TrendingUp } from 'lucide-react';
import { db } from '@/lib/db';
import { formatCurrency } from '@/lib/format';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

export function InventoryPage() {
  const [search, setSearch] = useState('');
  const products = db.products.list();

  const filtered = useMemo(() => products.filter((p) => {
    const q = search.toLowerCase();
    return !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.warehouse.toLowerCase().includes(q);
  }), [products, search]);

  const totalStock = products.reduce((s, p) => s + p.stock, 0);
  const totalValue = products.reduce((s, p) => s + p.stock * p.price, 0);
  const lowStock = products.filter((p) => p.stock <= p.minStock);
  const outOfStock = products.filter((p) => p.stock === 0);
  const warehouses = Array.from(new Set(products.map((p) => p.warehouse)));

  return (
    <div>
      <PageHeader title="Inventory" description="Real-time stock levels across all warehouses" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatBox icon={Package} label="Total Stock" value={String(totalStock)} gradient="from-blue-500 to-cyan-500" />
        <StatBox icon={Warehouse} label="Inventory Value" value={formatCurrency(totalValue)} gradient="from-emerald-500 to-teal-500" />
        <StatBox icon={AlertTriangle} label="Low Stock" value={String(lowStock.length)} gradient="from-amber-500 to-orange-500" />
        <StatBox icon={TrendingDown} label="Out of Stock" value={String(outOfStock.length)} gradient="from-red-500 to-rose-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {warehouses.map((w) => {
          const items = products.filter((p) => p.warehouse === w);
          const value = items.reduce((s, p) => s + p.stock * p.price, 0);
          return (
            <Card key={w}>
              <CardHeader><CardTitle className="text-base flex items-center gap-2"><Warehouse className="w-4 h-4" />{w}</CardTitle></CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{items.reduce((s, p) => s + p.stock, 0)} <span className="text-sm font-normal text-muted-foreground">units</span></p>
                <p className="text-sm text-muted-foreground">{formatCurrency(value)} value</p>
                <p className="text-xs text-muted-foreground mt-1">{items.length} products</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="relative mb-4 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search inventory..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Warehouse</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Min Stock</TableHead>
              <TableHead>Value</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((p) => {
              const low = p.stock <= p.minStock;
              const out = p.stock === 0;
              return (
                <motion.tr key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hover:bg-muted/40">
                  <TableCell>
                    <p className="font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.sku}</p>
                  </TableCell>
                  <TableCell className="text-sm">{p.warehouse}</TableCell>
                  <TableCell className={low ? 'text-red-600 dark:text-red-400 font-semibold' : ''}>{p.stock}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{p.minStock}</TableCell>
                  <TableCell className="font-medium">{formatCurrency(p.stock * p.price)}</TableCell>
                  <TableCell>
                    {out ? <Badge variant="destructive">Out of Stock</Badge> : low ? <Badge className="bg-amber-500">Low Stock</Badge> : <Badge className="bg-emerald-500">In Stock</Badge>}
                  </TableCell>
                </motion.tr>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function StatBox({ icon: Icon, label, value, gradient }: { icon: typeof Package; label: string; value: string; gradient: string }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
          </div>
          <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${gradient} grid place-items-center text-white`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
