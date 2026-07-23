import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Plus, PhoneCall, Calendar, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/lib/db';
import { useAuth } from '@/lib/auth';
import { formatDate, paginate } from '@/lib/format';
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
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Pagination } from '@/components/shared/Pagination';
import { EmptyState } from '@/components/shared/EmptyState';

export function FollowUpsPage() {
  const { user } = useAuth();
  const [followUps, setFollowUps] = useState(db.followups.list());
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');
  const [outcome, setOutcome] = useState('');

  const refresh = () => setFollowUps(db.followups.list());
  const customers = db.customers.list();

  const sorted = useMemo(() => [...followUps].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()), [followUps]);
  const { rows, pages, total } = paginate(sorted, page, 8);

  const upcoming = sorted.filter((f) => new Date(f.date) >= new Date(new Date().toDateString())).slice(0, 5);

  const submit = () => {
    if (!customerId || !note) { toast.error('Customer and note are required'); return; }
    const c = db.customers.byId(customerId)!;
    db.followups.create({
      customerId: c.id,
      customerName: c.businessName,
      date,
      note,
      outcome,
      createdBy: user!.id,
    });
    db.customers.update(c.id, { followUpDate: date });
    setModalOpen(false); setCustomerId(''); setNote(''); setOutcome('');
    refresh();
    toast.success('Follow-up scheduled');
  };

  return (
    <div>
      <PageHeader title="CRM Follow Ups" description={`${upcoming.length} upcoming follow-ups`}>
        <Button onClick={() => setModalOpen(true)}><Plus className="w-4 h-4 mr-2" />Schedule Follow Up</Button>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <Card className="lg:col-span-1">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-5 h-5 text-primary" />
              <p className="font-semibold">Upcoming Follow Ups</p>
            </div>
            {upcoming.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">No upcoming follow-ups.</p>
            ) : (
              <div className="space-y-2">
                {upcoming.map((f) => (
                  <div key={f.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition">
                    <div className="w-8 h-8 rounded-full bg-primary/10 grid place-items-center shrink-0">
                      <PhoneCall className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{f.customerName}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(f.date)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
          <div className="rounded-xl border bg-card">
            {rows.length === 0 ? (
              <EmptyState icon={<PhoneCall className="w-8 h-8" />} title="No follow-ups recorded" description="Schedule your first follow-up to start tracking customer interactions." />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="hidden md:table-cell">Note</TableHead>
                    <TableHead>Outcome</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((f) => (
                    <motion.tr key={f.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hover:bg-muted/40">
                      <TableCell className="font-medium">{f.customerName}</TableCell>
                      <TableCell>{formatDate(f.date)}</TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-muted-foreground max-w-xs truncate">{f.note}</TableCell>
                      <TableCell>{f.outcome ? <Badge variant="secondary">{f.outcome}</Badge> : <span className="text-muted-foreground text-sm">-</span>}</TableCell>
                    </motion.tr>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
          {rows.length > 0 && <Pagination page={page} pages={pages} onPage={setPage} total={total} />}
        </div>
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Schedule Follow Up</DialogTitle></DialogHeader>
          <div className="space-y-3 py-2">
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
              <Label>Date *</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Note *</Label>
              <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Discussion topic..." />
            </div>
            <div className="space-y-1.5">
              <Label>Outcome</Label>
              <Input value={outcome} onChange={(e) => setOutcome(e.target.value)} placeholder="Expected result" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={submit}><CheckCircle className="w-4 h-4 mr-2" />Schedule</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
