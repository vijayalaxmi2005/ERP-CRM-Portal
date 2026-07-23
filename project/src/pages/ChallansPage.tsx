import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Eye, Trash2, FileText, CheckCircle, XCircle, Download } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/lib/db';
import { useAuth } from '@/lib/auth';
import type { SalesChallan, ChallanItem } from '@/lib/types';
import { formatCurrency, formatDateTime, paginate, exportCSV } from '@/lib/format';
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
import { ChallanDetailModal } from '@/components/challan/ChallanDetailModal';

const statusConfig: Record<string, { variant: 'default' | 'secondary' | 'destructive'; label: string }> = {
  draft: { variant: 'secondary', label: 'Draft' },
  confirmed: { variant: 'default', label: 'Confirmed' },
  cancelled: { variant: 'destructive', label: 'Cancelled' },
};

export function ChallansPage() {
  const { user } = useAuth();
  const [challans, setChallans] = useState<SalesChallan[]>(db.challans.list());
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [viewId, setViewId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const refresh = () => setChallans(db.challans.list());

  const filtered = useMemo(() => challans.filter((c) => {
    const q = search.toLowerCase();
    const mq = !q || c.number.toLowerCase().includes(q) || c.customerName.toLowerCase().includes(q);
    const ms = statusFilter === 'all' || c.status === statusFilter;
    return mq && ms;
  }), [challans, search, statusFilter]);

  const { rows, pages, total } = paginate(filtered, page, 8);

  const handleDelete = () => {
    if (!deleteId) return;
    db.challans.delete(deleteId);
    setDeleteId(null); refresh();
    toast.success('Challan deleted');
  };

  const handleConfirm = (id: string) => {
    try {
      db.challans.confirm(id);
      refresh();
      toast.success('Challan confirmed. Stock updated.');
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const handleCancel = (id: string) => {
    db.challans.cancel(id);
    refresh();
    toast.success('Challan cancelled');
  };

  const handleExport = () => {
    exportCSV('challans.csv', ['Number', 'Customer', 'Status', 'Items', 'Subtotal', 'Tax', 'Discount', 'Grand Total', 'Date'], filtered.map((c) => [c.number, c.customerName, c.status, c.items.length, c.subtotal, c.taxAmount, c.discount, c.grandTotal, c.createdAt]));
    toast.success('Exported to CSV');
  };

  const viewChallan = viewId ? db.challans.byId(viewId) : null;

  return (
    <div>
      <PageHeader title="Sales Challans" description={`${challans.length} challans · ${challans.filter((c) => c.status === 'draft').length} pending`}>
        <Button variant="outline" onClick={handleExport}><Download className="w-4 h-4 mr-2" />Export</Button>
        <Button onClick={() => setCreateOpen(true)}><Plus className="w-4 h-4 mr-2" />New Challan</Button>
      </PageHeader>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search by number or customer..." className="pl-10" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
          <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-xl border bg-card">
        {rows.length === 0 ? (
          <EmptyState icon={<FileText className="w-8 h-8" />} title="No challans found" description="Create your first sales challan to get started." action={<Button onClick={() => setCreateOpen(true)}><Plus className="w-4 h-4 mr-2" />New Challan</Button>} />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Number</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead className="hidden md:table-cell">Items</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden lg:table-cell">Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((c) => (
                <motion.tr key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hover:bg-muted/40">
                  <TableCell className="font-medium">{c.number}</TableCell>
                  <TableCell>{c.customerName}</TableCell>
                  <TableCell className="hidden md:table-cell">{c.items.length}</TableCell>
                  <TableCell className="font-medium">{formatCurrency(c.grandTotal)}</TableCell>
                  <TableCell><Badge variant={statusConfig[c.status].variant}>{statusConfig[c.status].label}</Badge></TableCell>
                  <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{formatDateTime(c.createdAt)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" onClick={() => setViewId(c.id)} title="View"><Eye className="w-4 h-4" /></Button>
                      {c.status === 'draft' && (
                        <Button size="icon" variant="ghost" className="text-emerald-600" onClick={() => handleConfirm(c.id)} title="Confirm"><CheckCircle className="w-4 h-4" /></Button>
                      )}
                      {c.status === 'draft' && (
                        <Button size="icon" variant="ghost" className="text-amber-600" onClick={() => handleCancel(c.id)} title="Cancel"><XCircle className="w-4 h-4" /></Button>
                      )}
                      <Button size="icon" variant="ghost" className="text-destructive" onClick={() => setDeleteId(c.id)} title="Delete"><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {rows.length > 0 && <Pagination page={page} pages={pages} onPage={setPage} total={total} />}

      <ChallanCreateModal open={createOpen} onOpenChange={setCreateOpen} onSaved={refresh} createdBy={user!.name} />

      {viewChallan && <ChallanDetailModal challan={viewChallan} onClose={() => setViewId(null)} onConfirm={handleConfirm} onCancel={handleCancel} onInvoice={() => {
        const inv = db.invoices.create({
          number: db.invoices.nextNumber(),
          challanId: viewChallan.id,
          challanNumber: viewChallan.number,
          customerId: viewChallan.customerId,
          customerName: viewChallan.customerName,
          items: viewChallan.items,
          subtotal: viewChallan.subtotal,
          taxAmount: viewChallan.taxAmount,
          discount: viewChallan.discount,
          grandTotal: viewChallan.grandTotal,
          paid: false,
        });
        toast.success(`Invoice ${inv.number} generated`);
        setViewId(null);
      }} />}

      <ConfirmDialog open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)} title="Delete challan?" description="This will permanently remove the challan record." onConfirm={handleDelete} destructive />
    </div>
  );
}

interface CreateProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSaved: () => void;
  createdBy: string;
}

function ChallanCreateModal({ open, onOpenChange, onSaved, createdBy }: CreateProps) {
  const customers = db.customers.list();
  const products = db.products.list();
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState<ChallanItem[]>([]);
  const [taxRate, setTaxRate] = useState(18);
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState('');
  const [productPicker, setProductPicker] = useState('');

  useEffect(() => {
    if (open) {
      setCustomerId(''); setItems([]); setTaxRate(18); setDiscount(0); setNotes(''); setProductPicker('');
    }
  }, [open]);

  const addProduct = (pid: string) => {
    const p = db.products.byId(pid);
    if (!p) return;
    if (items.find((i) => i.productId === pid)) { toast.error('Product already added'); return; }
    setItems([...items, {
      productId: p.id, productName: p.name, sku: p.sku, price: p.price, quantity: 1, snapshotPrice: p.price,
    }]);
    setProductPicker('');
  };

  const updateQty = (pid: string, qty: number) => setItems(items.map((i) => i.productId === pid ? { ...i, quantity: Math.max(1, qty) } : i));
  const removeItem = (pid: string) => setItems(items.filter((i) => i.productId !== pid));

  const subtotal = items.reduce((s, i) => s + i.snapshotPrice * i.quantity, 0);
  const taxAmount = Math.round(subtotal * (taxRate / 100) * 100) / 100;
  const grandTotal = Math.round((subtotal + taxAmount - discount) * 100) / 100;

  const save = (status: 'draft' | 'confirmed') => {
    if (!customerId) { toast.error('Select a customer'); return; }
    if (items.length === 0) { toast.error('Add at least one product'); return; }
    const customer = db.customers.byId(customerId)!;
    try {
      const ch = db.challans.create({
        number: db.challans.nextNumber(),
        customerId: customer.id,
        customerName: customer.businessName,
        items,
        subtotal,
        taxRate,
        taxAmount,
        discount,
        grandTotal,
        status,
        notes,
        createdBy,
        confirmedAt: null,
      });
      if (status === 'confirmed') {
        db.challans.confirm(ch.id);
      }
      onOpenChange(false);
      onSaved();
      toast.success(status === 'draft' ? 'Challan saved as draft' : 'Challan confirmed. Stock updated.');
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New Sales Challan</DialogTitle>
          <DialogDescription>Create a new challan. Stock decreases only after confirmation.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Customer *</Label>
              <Select value={customerId} onValueChange={setCustomerId}>
                <SelectTrigger><SelectValue placeholder="Select customer" /></SelectTrigger>
                <SelectContent>
                  {customers.map((c) => <SelectItem key={c.id} value={c.id}>{c.businessName}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Add Product</Label>
              <Select value={productPicker} onValueChange={addProduct}>
                <SelectTrigger><SelectValue placeholder="Select product to add" /></SelectTrigger>
                <SelectContent>
                  {products.map((p) => <SelectItem key={p.id} value={p.id}>{p.name} ({p.stock} in stock)</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          {items.length > 0 && (
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead className="w-24">Qty</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((i) => (
                    <TableRow key={i.productId}>
                      <TableCell className="font-medium">{i.productName}<p className="text-xs text-muted-foreground">{i.sku}</p></TableCell>
                      <TableCell>{formatCurrency(i.snapshotPrice)}</TableCell>
                      <TableCell>
                        <Input type="number" min={1} value={i.quantity} onChange={(e) => updateQty(i.productId, +e.target.value)} className="h-8 w-20" />
                      </TableCell>
                      <TableCell className="font-medium">{formatCurrency(i.snapshotPrice * i.quantity)}</TableCell>
                      <TableCell><Button size="icon" variant="ghost" className="text-destructive h-8 w-8" onClick={() => removeItem(i.productId)}><Trash2 className="w-4 h-4" /></Button></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Tax Rate (%)</Label>
              <Input type="number" value={taxRate} onChange={(e) => setTaxRate(+e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Discount (₹)</Label>
              <Input type="number" value={discount} onChange={(e) => setDiscount(+e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Notes</Label>
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          <Card>
            <CardContent className="p-4 space-y-2 text-sm">
              <Row label="Subtotal" value={formatCurrency(subtotal)} />
              <Row label={`Tax (${taxRate}%)`} value={formatCurrency(taxAmount)} />
              <Row label="Discount" value={`- ${formatCurrency(discount)}`} />
              <div className="border-t pt-2 flex justify-between font-bold text-base">
                <span>Grand Total</span>
                <span className="gradient-text">{formatCurrency(grandTotal)}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant="secondary" onClick={() => save('draft')}>Save as Draft</Button>
          <Button onClick={() => save('confirmed')}>Confirm Challan</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
