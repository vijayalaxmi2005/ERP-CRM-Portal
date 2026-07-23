import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, UserCog, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/lib/db';
import { useAuth } from '@/lib/auth';
import type { User, Role } from '@/lib/types';
import { roleLabels, roleColors, rolePermissions } from '@/lib/permissions';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';

export function UsersPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>(db.users.list());
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const refresh = () => setUsers(db.users.list());

  const handleDelete = () => {
    if (!deleteId) return;
    if (deleteId === user!.id) { toast.error('You cannot delete your own account'); setDeleteId(null); return; }
    db.users.delete(deleteId);
    setDeleteId(null); refresh();
    toast.success('User deleted');
  };

  return (
    <div>
      <PageHeader title="Users & Roles" description={`${users.length} users · 4 roles with RBAC`}>
        <Button onClick={() => { setEditing(null); setModalOpen(true); }}><Plus className="w-4 h-4 mr-2" />Add User</Button>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-base">Users</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="hidden md:table-cell">Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <motion.tr key={u.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hover:bg-muted/40">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full gradient-primary grid place-items-center text-sm font-semibold text-white">{u.name.charAt(0)}</div>
                        <div>
                          <p className="font-medium">{u.name}{u.id === user!.id && <span className="text-xs text-muted-foreground ml-1">(You)</span>}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell><Badge className={roleColors[u.role]}>{roleLabels[u.role]}</Badge></TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge variant={u.active ? 'default' : 'outline'}>{u.active ? 'Active' : 'Inactive'}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button size="icon" variant="ghost" onClick={() => { setEditing(u); setModalOpen(true); }}><Pencil className="w-4 h-4" /></Button>
                        <Button size="icon" variant="ghost" className="text-destructive" onClick={() => setDeleteId(u.id)} disabled={u.id === user!.id}><Trash2 className="w-4 h-4" /></Button>
                      </div>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Shield className="w-4 h-4" />Role Permissions</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {(Object.keys(rolePermissions) as Role[]).map((r) => (
              <div key={r} className="rounded-lg border p-3">
                <Badge className={roleColors[r]}>{roleLabels[r]}</Badge>
                <p className="text-xs text-muted-foreground mt-2">{rolePermissions[r].length} modules accessible</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {rolePermissions[r].slice(0, 5).map((p) => (
                    <span key={p} className="text-xs px-1.5 py-0.5 rounded bg-muted capitalize">{p}</span>
                  ))}
                  {rolePermissions[r].length > 5 && <span className="text-xs text-muted-foreground">+{rolePermissions[r].length - 5} more</span>}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <UserFormModal open={modalOpen} onOpenChange={setModalOpen} editing={editing} onSaved={refresh} />

      <ConfirmDialog open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)} title="Delete user?" description="This will permanently remove the user account." onConfirm={handleDelete} destructive />
    </div>
  );
}

function UserFormModal({ open, onOpenChange, editing, onSaved }: { open: boolean; onOpenChange: (v: boolean) => void; editing: User | null; onSaved: () => void }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'sales' as Role, active: true });

  useEffect(() => {
    if (editing) setForm({ name: editing.name, email: editing.email, password: editing.password, role: editing.role, active: editing.active });
    else setForm({ name: '', email: '', password: '', role: 'sales', active: true });
  }, [editing, open]);

  const submit = () => {
    if (!form.name || !form.email || !form.password) { toast.error('All fields are required'); return; }
    if (editing) {
      db.users.update(editing.id, form);
      toast.success('User updated');
    } else {
      const exists = db.users.list().find((u) => u.email.toLowerCase() === form.email.toLowerCase());
      if (exists) { toast.error('Email already registered'); return; }
      db.users.create(form);
      toast.success('User created');
    }
    onOpenChange(false);
    onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>{editing ? 'Edit User' : 'Add User'}</DialogTitle></DialogHeader>
        <div className="space-y-3 py-2">
          <div className="space-y-1.5">
            <Label>Full Name</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label>Email</Label>
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label>Password</Label>
            <Input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Role</Label>
              <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v as Role })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Administrator</SelectItem>
                  <SelectItem value="sales">Sales Executive</SelectItem>
                  <SelectItem value="warehouse">Warehouse Manager</SelectItem>
                  <SelectItem value="accounts">Accounts Executive</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Active</Label>
              <div className="flex items-center h-10">
                <Switch checked={form.active} onCheckedChange={(v) => setForm({ ...form, active: v })} />
              </div>
            </div>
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
