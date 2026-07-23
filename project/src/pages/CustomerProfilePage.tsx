import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Phone, Mail, MapPin, Building2, Calendar, StickyNote, Plus, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/lib/db';
import { useAuth } from '@/lib/auth';
import { formatDate, formatDateTime } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { EmptyState } from '@/components/shared/EmptyState';

export function CustomerProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [customer, setCustomer] = useState(db.customers.byId(id || ''));
  const [followUps, setFollowUps] = useState(db.followups.byCustomer(id || ''));
  const [challans] = useState(db.challans.list().filter((c) => c.customerId === id));
  const [modalOpen, setModalOpen] = useState(false);
  const [note, setNote] = useState('');
  const [outcome, setOutcome] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const refresh = () => {
    setCustomer(db.customers.byId(id || ''));
    setFollowUps(db.followups.byCustomer(id || ''));
  };

  const timeline = useMemo(() => {
    const items: { date: string; title: string; desc: string; icon: string }[] = [];
    if (customer) items.push({ date: customer.createdAt, title: 'Customer created', desc: 'Added to CRM', icon: 'create' });
    followUps.forEach((f) => items.push({ date: f.createdAt, title: 'Follow-up logged', desc: f.note, icon: 'followup' }));
    challans.forEach((c) => items.push({ date: c.createdAt, title: `Challan ${c.number}`, desc: `${c.status} · ${c.items.length} items`, icon: 'challan' }));
    return items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [customer, followUps, challans]);

  if (!customer) {
    return <EmptyState title="Customer not found" description="This customer may have been deleted." action={<Button onClick={() => navigate('/customers')}>Back to Customers</Button>} />;
  }

  const addFollowUp = () => {
    if (!note) { toast.error('Note is required'); return; }
    db.followups.create({
      customerId: customer.id,
      customerName: customer.businessName,
      date,
      note,
      outcome,
      createdBy: user!.id,
    });
    db.customers.update(customer.id, { followUpDate: date });
    setNote(''); setOutcome(''); setModalOpen(false);
    refresh();
    toast.success('Follow-up logged');
  };

  return (
    <div>
      <Button variant="ghost" className="mb-4" onClick={() => navigate('/customers')}><ArrowLeft className="w-4 h-4 mr-2" />Back to Customers</Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-1">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full gradient-primary grid place-items-center text-2xl font-bold text-white mb-3">
                {customer.name.charAt(0)}
              </div>
              <h2 className="text-xl font-bold">{customer.businessName}</h2>
              <p className="text-sm text-muted-foreground">{customer.name}</p>
              <Badge className="capitalize mt-2">{customer.status}</Badge>
            </div>
            <div className="mt-6 space-y-3 text-sm">
              <Info icon={Building2} label="Type" value={<span className="capitalize">{customer.type}</span>} />
              <Info icon={Phone} label="Phone" value={customer.phone} />
              <Info icon={Mail} label="Email" value={customer.email} />
              <Info icon={MapPin} label="Address" value={`${customer.address}, ${customer.city}`} />
              <Info icon={FileText} label="GST" value={customer.gstNumber} />
              <Info icon={Calendar} label="Follow Up" value={formatDate(customer.followUpDate)} />
              <Info icon={StickyNote} label="Notes" value={customer.notes} />
            </div>
            <Button className="w-full mt-6" onClick={() => setModalOpen(true)}><Plus className="w-4 h-4 mr-2" />Log Follow Up</Button>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Timeline</CardTitle></CardHeader>
            <CardContent>
              {timeline.length === 0 ? (
                <EmptyState title="No activity yet" />
              ) : (
                <div className="relative pl-6 space-y-4">
                  <div className="absolute left-2 top-1 bottom-1 w-0.5 bg-border" />
                  {timeline.map((t, i) => (
                    <motion.div key={i} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="relative">
                      <div className="absolute -left-[18px] top-1 w-3 h-3 rounded-full bg-primary border-2 border-background" />
                      <p className="text-sm font-medium">{t.title}</p>
                      <p className="text-xs text-muted-foreground">{t.desc}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{formatDateTime(t.date)}</p>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Follow Up History</CardTitle></CardHeader>
            <CardContent>
              {followUps.length === 0 ? (
                <EmptyState title="No follow-ups recorded" />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Note</TableHead>
                      <TableHead>Outcome</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {followUps.map((f) => (
                      <TableRow key={f.id}>
                        <TableCell>{formatDate(f.date)}</TableCell>
                        <TableCell className="max-w-xs">{f.note}</TableCell>
                        <TableCell className="text-muted-foreground">{f.outcome || '-'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Log Follow Up</DialogTitle></DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label>Date</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Note</Label>
              <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Discussion details..." />
            </div>
            <div className="space-y-1.5">
              <Label>Outcome</Label>
              <Input value={outcome} onChange={(e) => setOutcome(e.target.value)} placeholder="Result / next step" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={addFollowUp}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Info({ icon: Icon, label, value }: { icon: typeof Phone; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-medium break-words">{value || '-'}</p>
      </div>
    </div>
  );
}
