import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, Eye, Printer, CheckCircle, Download, Receipt } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/lib/db';
import type { Invoice } from '@/lib/types';
import { formatCurrency, formatDate, paginate, exportCSV, printHTML } from '@/lib/format';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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

export function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>(db.invoices.list());
  const [search, setSearch] = useState('');
  const [paidFilter, setPaidFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [viewId, setViewId] = useState<string | null>(null);

  const refresh = () => setInvoices(db.invoices.list());

  const filtered = useMemo(() => invoices.filter((i) => {
    const q = search.toLowerCase();
    const mq = !q || i.number.toLowerCase().includes(q) || i.customerName.toLowerCase().includes(q);
    const mp = paidFilter === 'all' || (paidFilter === 'paid' ? i.paid : !i.paid);
    return mq && mp;
  }), [invoices, search, paidFilter]);

  const { rows, pages, total } = paginate(filtered, page, 8);

  const markPaid = (id: string) => { db.invoices.markPaid(id); refresh(); toast.success('Invoice marked as paid'); };

  const handleExport = () => {
    exportCSV('invoices.csv', ['Number', 'Challan', 'Customer', 'Subtotal', 'Tax', 'Discount', 'Total', 'Paid', 'Date'], filtered.map((i) => [i.number, i.challanNumber, i.customerName, i.subtotal, i.taxAmount, i.discount, i.grandTotal, i.paid ? 'Yes' : 'No', i.createdAt]));
    toast.success('Exported to CSV');
  };

  const viewInvoice = viewId ? db.invoices.byId(viewId) : null;

  const printInvoice = (inv: Invoice) => {
    const settings = db.settings.get();
    const html = `
    <!DOCTYPE html><html><head><title>${inv.number}</title>
    <style>
      body { font-family: 'Inter', Arial, sans-serif; padding: 40px; color: #1e293b; }
      .header { display: flex; justify-content: space-between; border-bottom: 3px solid #3b82f6; padding-bottom: 20px; margin-bottom: 30px; }
      .logo { font-size: 28px; font-weight: bold; color: #3b82f6; }
      .invoice-title { font-size: 32px; font-weight: bold; color: #1e293b; }
      .meta { margin-bottom: 30px; }
      .meta div { margin-bottom: 4px; }
      table { width: 100%; border-collapse: collapse; margin: 20px 0; }
      th { background: #3b82f6; color: white; padding: 12px; text-align: left; }
      td { padding: 12px; border-bottom: 1px solid #e2e8f0; }
      .totals { margin-left: auto; width: 300px; margin-top: 20px; }
      .totals div { display: flex; justify-content: space-between; padding: 8px 0; }
      .grand { border-top: 2px solid #1e293b; font-weight: bold; font-size: 18px; padding-top: 12px; }
      .footer { margin-top: 50px; text-align: center; color: #64748b; font-size: 12px; border-top: 1px solid #e2e8f0; padding-top: 20px; }
    </style></head><body>
      <div class="header">
        <div><div class="logo">${settings.companyName}</div><div>${settings.companyAddress}</div><div>GST: ${settings.gstNumber}</div></div>
        <div><div class="invoice-title">INVOICE</div><div>${inv.number}</div><div>${formatDate(inv.createdAt)}</div></div>
      </div>
      <div class="meta"><strong>Bill To:</strong><br/>${inv.customerName}</div>
      <table><thead><tr><th>Product</th><th>SKU</th><th>Price</th><th>Qty</th><th>Total</th></tr></thead><tbody>
        ${inv.items.map((i) => `<tr><td>${i.productName}</td><td>${i.sku}</td><td>${formatCurrency(i.snapshotPrice)}</td><td>${i.quantity}</td><td>${formatCurrency(i.snapshotPrice * i.quantity)}</td></tr>`).join('')}
      </tbody></table>
      <div class="totals">
        <div><span>Subtotal</span><span>${formatCurrency(inv.subtotal)}</span></div>
        <div><span>Tax</span><span>${formatCurrency(inv.taxAmount)}</span></div>
        <div><span>Discount</span><span>- ${formatCurrency(inv.discount)}</span></div>
        <div class="grand"><span>Grand Total</span><span>${formatCurrency(inv.grandTotal)}</span></div>
      </div>
      <div class="footer">${settings.companyName} · ${settings.companyEmail} · ${settings.companyPhone}<br/>Payment Status: ${inv.paid ? 'PAID' : 'PENDING'}</div>
    </body></html>`;
    printHTML(html);
  };

  return (
    <div>
      <PageHeader title="Invoices" description={`${invoices.length} invoices · ${invoices.filter((i) => !i.paid).length} unpaid`}>
        <Button variant="outline" onClick={handleExport}><Download className="w-4 h-4 mr-2" />Export</Button>
      </PageHeader>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search invoices..." className="pl-10" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <Select value={paidFilter} onValueChange={(v) => { setPaidFilter(v); setPage(1); }}>
          <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Payment" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="unpaid">Unpaid</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-xl border bg-card">
        {rows.length === 0 ? (
          <EmptyState icon={<Receipt className="w-8 h-8" />} title="No invoices found" description="Generate invoices from confirmed challans." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Number</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead className="hidden md:table-cell">Challan</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden lg:table-cell">Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((i) => (
                <motion.tr key={i.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hover:bg-muted/40">
                  <TableCell className="font-medium">{i.number}</TableCell>
                  <TableCell>{i.customerName}</TableCell>
                  <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{i.challanNumber}</TableCell>
                  <TableCell className="font-medium">{formatCurrency(i.grandTotal)}</TableCell>
                  <TableCell>{i.paid ? <Badge className="bg-emerald-500">Paid</Badge> : <Badge variant="destructive">Unpaid</Badge>}</TableCell>
                  <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{formatDate(i.createdAt)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" onClick={() => setViewId(i.id)} title="View"><Eye className="w-4 h-4" /></Button>
                      <Button size="icon" variant="ghost" onClick={() => printInvoice(i)} title="Print / PDF"><Printer className="w-4 h-4" /></Button>
                      {!i.paid && <Button size="icon" variant="ghost" className="text-emerald-600" onClick={() => markPaid(i.id)} title="Mark Paid"><CheckCircle className="w-4 h-4" /></Button>}
                    </div>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {rows.length > 0 && <Pagination page={page} pages={pages} onPage={setPage} total={total} />}

      {viewInvoice && (
        <Dialog open onOpenChange={() => setViewId(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader><DialogTitle>{viewInvoice.number}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><p className="text-xs text-muted-foreground">Customer</p><p className="font-medium">{viewInvoice.customerName}</p></div>
                <div><p className="text-xs text-muted-foreground">Date</p><p className="font-medium">{formatDate(viewInvoice.createdAt)}</p></div>
                <div><p className="text-xs text-muted-foreground">Challan</p><p className="font-medium">{viewInvoice.challanNumber}</p></div>
                <div><p className="text-xs text-muted-foreground">Status</p>{viewInvoice.paid ? <Badge className="bg-emerald-500">Paid</Badge> : <Badge variant="destructive">Unpaid</Badge>}</div>
              </div>
              <div className="rounded-lg border">
                <Table>
                  <TableHeader><TableRow><TableHead>Product</TableHead><TableHead>Price</TableHead><TableHead>Qty</TableHead><TableHead>Total</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {viewInvoice.items.map((i) => (
                      <TableRow key={i.productId}>
                        <TableCell className="font-medium">{i.productName}</TableCell>
                        <TableCell>{formatCurrency(i.snapshotPrice)}</TableCell>
                        <TableCell>{i.quantity}</TableCell>
                        <TableCell>{formatCurrency(i.snapshotPrice * i.quantity)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="ml-auto w-64 space-y-1 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatCurrency(viewInvoice.subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span>{formatCurrency(viewInvoice.taxAmount)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Discount</span><span>- {formatCurrency(viewInvoice.discount)}</span></div>
                <div className="flex justify-between font-bold border-t pt-1"><span>Grand Total</span><span className="gradient-text">{formatCurrency(viewInvoice.grandTotal)}</span></div>
              </div>
            </div>
            <DialogFooter>
              {!viewInvoice.paid && <Button variant="outline" onClick={() => { markPaid(viewInvoice.id); setViewId(null); }}><CheckCircle className="w-4 h-4 mr-2" />Mark Paid</Button>}
              <Button onClick={() => printInvoice(viewInvoice)}><Printer className="w-4 h-4 mr-2" />Print / PDF</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
