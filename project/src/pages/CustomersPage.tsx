import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Search, Pencil, Trash2, Eye, Download, Filter } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/lib/db';
import { useAuth } from '@/lib/auth';
import type { Customer, CustomerType, CustomerStatus } from '@/lib/types';
import { formatDate, paginate, exportCSV } from '@/lib/format';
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
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Pagination } from '@/components/shared/Pagination';
import { EmptyState } from '@/components/shared/EmptyState';
import { TableSkeleton } from '@/components/shared/TableSkeleton';

const statusVariant: Record<CustomerStatus, 'default' | 'secondary' | 'outline'> = {
  active: 'default',
  lead: 'secondary',
  inactive: 'outline',
};

export function CustomersPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>(db.customers.list());
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const refresh = () => setCustomers(db.customers.list());

  const filtered = useMemo(() => {
    return customers.filter((c) => {
      const q = search.toLowerCase();
      const matchQ = !q || c.name.toLowerCase().includes(q) || c.businessName.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.phone.includes(q);
      const matchT = typeFilter === 'all' || c.type === typeFilter;
      const matchS = statusFilter === 'all' || c.status === statusFilter;
      return matchQ && matchT && matchS;
    });
  }, [customers, search, typeFilter, statusFilter]);

  const { rows, pages, total } = paginate(filtered, page, 8);

  const openCreate = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (c: Customer) => { setEditing(c); setModalOpen(true); };

  const handleDelete = () => {
    if (!deleteId) return;
    db.customers.delete(deleteId);
    setDeleteId(null);
    refresh();
    toast.success('Customer deleted');
  };

  const handleExport = () => {
    exportCSV('customers.csv', ['Name', 'Business', 'Phone', 'Email', 'Type', 'Status', 'City'], filtered.map((c) => [c.name, c.businessName, c.phone, c.email, c.type, c.status, c.city]));
    toast.success('Exported to CSV');
  };

  return (
    <div>
      <PageHeader title="Customers" description={`${customers.length} customers in your CRM`}>
        <Button variant="outline" onClick={handleExport}><Download className="w-4 h-4 mr-2" />Export CSV</Button>
        <Button onClick={openCreate}><Plus className="w-4 h-4 mr-2" />Add Customer</Button>
      </PageHeader>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search customers..." className="pl-10" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v); setPage(1); }}>
          <SelectTrigger className="w-full sm:w-40"><Filter className="w-4 h-4 mr-2" /><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="retail">Retail</SelectItem>
            <SelectItem value="wholesale">Wholesale</SelectItem>
            <SelectItem value="distributor">Distributor</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
          <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="lead">Lead</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-xl border bg-card">
        {loading ? (
          <div className="p-4"><TableSkeleton /></div>
        ) : rows.length === 0 ? (
          <EmptyState title="No customers found" description="Try adjusting filters or add a new customer." action={<Button onClick={openCreate}><Plus className="w-4 h-4 mr-2" />Add Customer</Button>} />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead className="hidden md:table-cell">Type</TableHead>
                <TableHead className="hidden lg:table-cell">City</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden md:table-cell">Follow Up</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((c) => (
                <motion.tr key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hover:bg-muted/40">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full gradient-primary grid place-items-center text-sm font-semibold text-white shrink-0">{c.name.charAt(0)}</div>
                      <div className="min-w-0">
                        <p className="font-medium truncate">{c.businessName}</p>
                        <p className="text-xs text-muted-foreground truncate">{c.name} · {c.phone}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell capitalize">{c.type}</TableCell>
                  <TableCell className="hidden lg:table-cell">{c.city}</TableCell>
                  <TableCell><Badge variant={statusVariant[c.status]} className="capitalize">{c.status}</Badge></TableCell>
                  <TableCell className="hidden md:table-cell text-sm">{formatDate(c.followUpDate)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" onClick={() => navigate(`/customers/${c.id}`)}><Eye className="w-4 h-4" /></Button>
                      <Button size="icon" variant="ghost" onClick={() => openEdit(c)}><Pencil className="w-4 h-4" /></Button>
                      <Button size="icon" variant="ghost" className="text-destructive" onClick={() => setDeleteId(c.id)}><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {!loading && rows.length > 0 && <Pagination page={page} pages={pages} onPage={setPage} total={total} />}

      <CustomerFormModal open={modalOpen} onOpenChange={setModalOpen} editing={editing} onSaved={() => { refresh(); setLoading(false); }} createdBy={user!.id} />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(v) => !v && setDeleteId(null)}
        title="Delete customer?"
        description="This will permanently remove the customer and their follow-up history. This action cannot be undone."
        onConfirm={handleDelete}
        destructive
      />
    </div>
  );
}

interface FormProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editing: Customer | null;
  onSaved: () => void;
  createdBy: string;
}

function CustomerFormModal({ open, onOpenChange, editing, onSaved, createdBy }: FormProps) {
  const [form, setForm] = useState<Omit<Customer, 'id' | 'createdAt' | 'createdBy'>>({
    name: '', businessName: '', phone: '', email: '', gstNumber: '', type: 'retail',
    address: '', city: '', status: 'lead', followUpDate: null, notes: '',
  });

  useEffect(() => {
    if (editing) {
      setForm({
        name: editing.name, businessName: editing.businessName, phone: editing.phone, email: editing.email,
        gstNumber: editing.gstNumber, type: editing.type, address: editing.address, city: editing.city,
        status: editing.status, followUpDate: editing.followUpDate, notes: editing.notes,
      });
    } else {
      setForm({ name: '', businessName: '', phone: '', email: '', gstNumber: '', type: 'retail', address: '', city: '', status: 'lead', followUpDate: null, notes: '' });
    }
  }, [editing, open]);

  const set = (k: keyof typeof form, v: string | null) => setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    if (!form.name || !form.businessName || !form.phone) {
      toast.error('Name, business name and phone are required');
      return;
    }
    if (editing) {
      db.customers.update(editing.id, form);
      toast.success('Customer updated');
    } else {
      db.customers.create({ ...form, createdBy });
      toast.success('Customer added');
    }
    onOpenChange(false);
    onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editing ? 'Edit Customer' : 'Add Customer'}</DialogTitle>
          <DialogDescription>{editing ? 'Update customer information' : 'Create a new customer record'}</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-4 py-2">
          <Field label="Customer Name *"><Input value={form.name} onChange={(e) => set('name', e.target.value)} /></Field>
          <Field label="Business Name *"><Input value={form.businessName} onChange={(e) => set('businessName', e.target.value)} /></Field>
          <Field label="Phone *"><Input value={form.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
          <Field label="Email"><Input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} /></Field>
          <Field label="GST Number"><Input value={form.gstNumber} onChange={(e) => set('gstNumber', e.target.value)} /></Field>
          <Field label="City"><Input value={form.city} onChange={(e) => set('city', e.target.value)} /></Field>
          <Field label="Customer Type">
            <Select value={form.type} onValueChange={(v) => set('type', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="retail">Retail</SelectItem>
                <SelectItem value="wholesale">Wholesale</SelectItem>
                <SelectItem value="distributor">Distributor</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Status">
            <Select value={form.status} onValueChange={(v) => set('status', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="lead">Lead</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Follow Up Date"><Input type="date" value={form.followUpDate || ''} onChange={(e) => set('followUpDate', e.target.value || null)} /></Field>
          <div className="col-span-2">
            <Field label="Address"><Input value={form.address} onChange={(e) => set('address', e.target.value)} /></Field>
          </div>
          <div className="col-span-2">
            <Field label="Notes"><Input value={form.notes} onChange={(e) => set('notes', e.target.value)} /></Field>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit}>{editing ? 'Update' : 'Create'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      {children}
    </div>
  );
}
