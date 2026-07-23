import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownCircle, ArrowUpCircle, Plus, Search } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/lib/db';
import { useAuth } from '@/lib/auth';
import type { MovementType } from '@/lib/types';
import { formatDateTime, paginate, exportCSV } from '@/lib/format';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Pagination } from '@/components/shared/Pagination';
import { EmptyState } from '@/components/shared/EmptyState';

export function MovementsPage() {
  const { user } = useAuth();
  const [movements, setMovements] = useState(db.movements.list());
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [productId, setProductId] = useState('');
  const [type, setType] = useState<MovementType>('in');
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState('');

  const refresh = () => setMovements(db.movements.list());
  const products = db.products.list();

  const filtered = useMemo(() => movements.filter((m) => {
    const q = search.toLowerCase();
    const mq = !q || m.productName.toLowerCase().includes(q) || m.reason.toLowerCase().includes(q);
    const mt = typeFilter === 'all' || m.type === typeFilter;
    return mq && mt;
  }), [movements, search, typeFilter]);

  const { rows, pages, total } = paginate(filtered, page, 10);

  const submit = () => {
    if (!productId || quantity <= 0) { toast.error('Select a product and valid quantity'); return; }
    const p = db.products.byId(productId);
    if (!p) return;
    if (type === 'out' && quantity > p.stock) { toast.error(`Insufficient stock. Available: ${p.stock}`); return; }
    db.movements.create({
      productId: p.id,
      productName: p.name,
      type,
      quantity,
      reason: reason || (type === 'in' ? 'Stock addition' : 'Stock removal'),
      createdBy: user!.name,
    });
    setModalOpen(false); setProductId(''); setQuantity(1); setReason('');
    refresh();
    toast.success('Stock movement recorded');
  };

  const handleExport = () => {
    exportCSV('stock_movements.csv', ['Product', 'Type', 'Quantity', 'Reason', 'Date', 'By'], filtered.map((m) => [m.productName, m.type, m.quantity, m.reason, m.createdAt, m.createdBy]));
    toast.success('Exported to CSV');
  };

  return (
    <div>
      <PageHeader title="Stock Movement" description="Track all stock IN and OUT transactions">
        <Button variant="outline" onClick={handleExport}>Export CSV</Button>
        <Button onClick={() => setModalOpen(true)}><Plus className="w-4 h-4 mr-2" />New Movement</Button>
      </PageHeader>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search movements..." className="pl-10" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v); setPage(1); }}>
          <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="in">Stock IN</SelectItem>
            <SelectItem value="out">Stock OUT</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-xl border bg-card">
        {rows.length === 0 ? (
          <EmptyState title="No movements found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead className="hidden md:table-cell">Reason</TableHead>
                <TableHead className="hidden lg:table-cell">By</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((m) => (
                <motion.tr key={m.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hover:bg-muted/40">
                  <TableCell>
                    {m.type === 'in' ? (
                      <Badge className="bg-emerald-500"><ArrowDownCircle className="w-3 h-3 mr-1" />IN</Badge>
                    ) : (
                      <Badge variant="destructive"><ArrowUpCircle className="w-3 h-3 mr-1" />OUT</Badge>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{m.productName}</TableCell>
                  <TableCell>{m.quantity}</TableCell>
                  <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{m.reason}</TableCell>
                  <TableCell className="hidden lg:table-cell text-sm">{m.createdBy}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatDateTime(m.createdAt)}</TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {rows.length > 0 && <Pagination page={page} pages={pages} onPage={setPage} total={total} />}

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Record Stock Movement</DialogTitle></DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label>Product</Label>
              <Select value={productId} onValueChange={setProductId}>
                <SelectTrigger><SelectValue placeholder="Select product" /></SelectTrigger>
                <SelectContent>
                  {products.map((p) => <SelectItem key={p.id} value={p.id}>{p.name} ({p.stock} in stock)</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select value={type} onValueChange={(v) => setType(v as MovementType)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in">Stock IN</SelectItem>
                    <SelectItem value="out">Stock OUT</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Quantity</Label>
                <Input type="number" min={1} value={quantity} onChange={(e) => setQuantity(+e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Reason</Label>
              <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Purchase, Sale, Return, Damaged..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={submit}>Record Movement</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
