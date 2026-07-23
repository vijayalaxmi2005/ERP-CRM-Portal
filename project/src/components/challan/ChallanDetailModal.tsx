import { formatCurrency } from '@/lib/format';
import type { SalesChallan } from '@/lib/types';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { CheckCircle, XCircle, Receipt, Download } from 'lucide-react';

interface Props {
  challan: SalesChallan;
  onClose: () => void;
  onConfirm: (id: string) => void;
  onCancel: (id: string) => void;
  onInvoice: () => void;
}

export function ChallanDetailModal({ challan, onClose, onConfirm, onCancel, onInvoice }: Props) {
  const statusVariant: Record<string, 'default' | 'secondary' | 'destructive'> = {
    draft: 'secondary', confirmed: 'default', cancelled: 'destructive',
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>{challan.number}</span>
            <Badge variant={statusVariant[challan.status]} className="capitalize">{challan.status}</Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Info label="Customer" value={challan.customerName} />
            <Info label="Date" value={new Date(challan.createdAt).toLocaleDateString('en-IN')} />
            <Info label="Created By" value={challan.createdBy} />
            <Info label="Items" value={String(challan.items.length)} />
          </div>

          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {challan.items.map((i) => (
                  <TableRow key={i.productId}>
                    <TableCell className="font-medium">{i.productName}<p className="text-xs text-muted-foreground">{i.sku}</p></TableCell>
                    <TableCell>{formatCurrency(i.snapshotPrice)}</TableCell>
                    <TableCell>{i.quantity}</TableCell>
                    <TableCell className="font-medium">{formatCurrency(i.snapshotPrice * i.quantity)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <Card>
            <CardContent className="p-4 space-y-2 text-sm">
              <Row label="Subtotal" value={formatCurrency(challan.subtotal)} />
              <Row label={`Tax (${challan.taxRate}%)`} value={formatCurrency(challan.taxAmount)} />
              <Row label="Discount" value={`- ${formatCurrency(challan.discount)}`} />
              <div className="border-t pt-2 flex justify-between font-bold text-base">
                <span>Grand Total</span>
                <span className="gradient-text">{formatCurrency(challan.grandTotal)}</span>
              </div>
            </CardContent>
          </Card>

          {challan.notes && <p className="text-sm text-muted-foreground">Notes: {challan.notes}</p>}
        </div>

        <DialogFooter className="flex-wrap gap-2">
          {challan.status === 'draft' && (
            <>
              <Button variant="outline" className="text-amber-600" onClick={() => { onCancel(challan.id); onClose(); }}><XCircle className="w-4 h-4 mr-2" />Cancel</Button>
              <Button variant="outline" onClick={() => { onConfirm(challan.id); onClose(); }}><CheckCircle className="w-4 h-4 mr-2" />Confirm</Button>
            </>
          )}
          {challan.status === 'confirmed' && (
            <Button onClick={onInvoice}><Receipt className="w-4 h-4 mr-2" />Generate Invoice</Button>
          )}
          <Button variant="ghost" onClick={onClose}><Download className="w-4 h-4 mr-2" />Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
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
