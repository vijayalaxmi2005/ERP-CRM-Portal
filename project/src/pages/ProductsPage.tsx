import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Pencil, Trash2, Download, Package, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/lib/db';
import type { Product } from '@/lib/types';
import { formatCurrency, paginate, exportCSV } from '@/lib/format';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Pagination } from '@/components/shared/Pagination';
import { EmptyState } from '@/components/shared/EmptyState';

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>(db.products.list());
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const refresh = () => setProducts(db.products.list());
  const categories = useMemo(() => Array.from(new Set(products.map((p) => p.category))), [products]);

  const filtered = useMemo(() => products.filter((p) => {
    const q = search.toLowerCase();
    const mq = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.barcode.includes(q);
    const mc = catFilter === 'all' || p.category === catFilter;
    return mq && mc;
  }), [products, search, catFilter]);

  const { rows, pages, total } = paginate(filtered, page, 8);

  const handleDelete = () => {
    if (!deleteId) return;
    db.products.delete(deleteId);
    setDeleteId(null); refresh();
    toast.success('Product deleted');
  };

  const handleExport = () => {
    exportCSV('products.csv', ['Name', 'SKU', 'Category', 'Price', 'Stock', 'Min Stock', 'Warehouse'], filtered.map((p) => [p.name, p.sku, p.category, p.price, p.stock, p.minStock, p.warehouse]));
    toast.success('Exported to CSV');
  };

  const lowStock = products.filter((p) => p.stock <= p.minStock).length;
  const totalValue = products.reduce((s, p) => s + p.stock * p.price, 0);

  return (
    <div>
      <PageHeader title="Products" description={`${products.length} products across ${categories.length} categories`}>
        <Button variant="outline" onClick={handleExport}><Download className="w-4 h-4 mr-2" />Export CSV</Button>
        <Button onClick={() => { setEditing(null); setModalOpen(true); }}><Plus className="w-4 h-4 mr-2" />Add Product</Button>
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <MiniStat label="Total Products" value={String(products.length)} />
        <MiniStat label="Categories" value={String(categories.length)} />
        <MiniStat label="Low Stock" value={String(lowStock)} alert={lowStock > 0} />
        <MiniStat label="Inventory Value" value={formatCurrency(totalValue)} />
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search products, SKU, barcode..." className="pl-10" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <Select value={catFilter} onValueChange={(v) => { setCatFilter(v); setPage(1); }}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="Category" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-xl border bg-card">
        {rows.length === 0 ? (
          <EmptyState icon={<Package className="w-8 h-8" />} title="No products found" description="Add your first product to start tracking inventory." action={<Button onClick={() => { setEditing(null); setModalOpen(true); }}><Plus className="w-4 h-4 mr-2" />Add Product</Button>} />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead className="hidden md:table-cell">Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead className="hidden lg:table-cell">Warehouse</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((p) => {
                const low = p.stock <= p.minStock;
                return (
                  <motion.tr key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hover:bg-muted/40">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-muted grid place-items-center shrink-0">
                          <Package className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium truncate">{p.name}</p>
                          <p className="text-xs text-muted-foreground">{p.sku}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell"><Badge variant="secondary">{p.category}</Badge></TableCell>
                    <TableCell className="font-medium">{formatCurrency(p.price)}</TableCell>
                    <TableCell>
                      <span className={low ? 'text-red-600 dark:text-red-400 font-semibold' : ''}>{p.stock}</span>
                      {low && <AlertTriangle className="w-3.5 h-3.5 inline ml-1 text-red-500" />}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-sm">{p.warehouse}</TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button size="icon" variant="ghost" onClick={() => { setEditing(p); setModalOpen(true); }}><Pencil className="w-4 h-4" /></Button>
                        <Button size="icon" variant="ghost" className="text-destructive" onClick={() => setDeleteId(p.id)}><Trash2 className="w-4 h-4" /></Button>
                      </div>
                    </TableCell>
                  </motion.tr>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>

      {rows.length > 0 && <Pagination page={page} pages={pages} onPage={setPage} total={total} />}

      <ProductFormModal open={modalOpen} onOpenChange={setModalOpen} editing={editing} onSaved={refresh} />

      <ConfirmDialog open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)} title="Delete product?" description="This will permanently remove the product from your catalog." onConfirm={handleDelete} destructive />
    </div>
  );
}

function MiniStat({ label, value, alert }: { label: string; value: string; alert?: boolean }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className={`text-xl font-bold mt-1 ${alert ? 'text-red-600 dark:text-red-400' : ''}`}>{value}</p>
      </CardContent>
    </Card>
  );
}

function ProductFormModal({ open, onOpenChange, editing, onSaved }: { open: boolean; onOpenChange: (v: boolean) => void; editing: Product | null; onSaved: () => void }) {
  const [form, setForm] = useState<Omit<Product, 'id' | 'createdAt'>>({
    name: '', sku: '', category: '', price: 0, stock: 0, minStock: 0, warehouse: 'Main Warehouse', barcode: '', description: '', image: '',
  });

  useEffect(() => {
    if (editing) {
      setForm({ name: editing.name, sku: editing.sku, category: editing.category, price: editing.price, stock: editing.stock, minStock: editing.minStock, warehouse: editing.warehouse, barcode: editing.barcode, description: editing.description, image: editing.image });
    } else {
      setForm({ name: '', sku: '', category: '', price: 0, stock: 0, minStock: 0, warehouse: 'Main Warehouse', barcode: '', description: '', image: '' });
    }
  }, [editing, open]);

  const set = (k: keyof typeof form, v: string | number) => setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    if (!form.name || !form.sku || !form.category) { toast.error('Name, SKU and category are required'); return; }
    if (editing) { db.products.update(editing.id, form); toast.success('Product updated'); }
    else { db.products.create(form); toast.success('Product added'); }
    onOpenChange(false); onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editing ? 'Edit Product' : 'Add Product'}</DialogTitle>
          <DialogDescription>{editing ? 'Update product information' : 'Create a new product in your catalog'}</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-4 py-2">
          <div className="col-span-2"><FieldL label="Product Name *"><Input value={form.name} onChange={(e) => set('name', e.target.value)} /></FieldL></div>
          <FieldL label="SKU *"><Input value={form.sku} onChange={(e) => set('sku', e.target.value)} /></FieldL>
          <FieldL label="Category *"><Input value={form.category} onChange={(e) => set('category', e.target.value)} /></FieldL>
          <FieldL label="Price (₹)"><Input type="number" value={form.price} onChange={(e) => set('price', +e.target.value)} /></FieldL>
          <FieldL label="Barcode"><Input value={form.barcode} onChange={(e) => set('barcode', e.target.value)} /></FieldL>
          <FieldL label="Stock"><Input type="number" value={form.stock} onChange={(e) => set('stock', +e.target.value)} /></FieldL>
          <FieldL label="Minimum Stock"><Input type="number" value={form.minStock} onChange={(e) => set('minStock', +e.target.value)} /></FieldL>
          <FieldL label="Warehouse">
            <Select value={form.warehouse} onValueChange={(v) => set('warehouse', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Main Warehouse">Main Warehouse</SelectItem>
                <SelectItem value="North Depot">North Depot</SelectItem>
                <SelectItem value="South Depot">South Depot</SelectItem>
              </SelectContent>
            </Select>
          </FieldL>
          <div className="col-span-2"><FieldL label="Description"><Input value={form.description} onChange={(e) => set('description', e.target.value)} /></FieldL></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit}>{editing ? 'Update' : 'Create'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function FieldL({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      {children}
    </div>
  );
}
