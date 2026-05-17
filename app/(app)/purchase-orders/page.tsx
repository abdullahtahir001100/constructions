'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageLoader } from '@/components/ui/page-loader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { Truck, Plus, Search, CircleCheck as CheckCircle2, Clock, Package, IndianRupee, Download, Printer, Eye, ArrowLeft, CreditCard as Edit, Trash2, Copy, Minus, LayoutGrid, List } from 'lucide-react';
import { mockPurchaseOrders, mockVendors, mockMaterials } from '@/lib/mock-data';

type ViewMode = 'list' | 'detail' | 'add' | 'edit';
type ViewToggle = 'card' | 'table';

const statusColors: Record<string, string> = {
  draft: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-950/30 dark:text-slate-400',
  approved: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  partial: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400',
};

const statusIcons: Record<string, typeof Clock> = {
  draft: Clock,
  approved: Clock,
  delivered: CheckCircle2,
  partial: Package,
  cancelled: Trash2,
};

const statusGradients: Record<string, string> = {
  draft: 'from-slate-50 to-white dark:from-slate-950/30 dark:to-card',
  approved: 'from-blue-50 to-white dark:from-blue-950/30 dark:to-card',
  delivered: 'from-emerald-50 to-white dark:from-emerald-950/30 dark:to-card',
  partial: 'from-amber-50 to-white dark:from-amber-950/30 dark:to-card',
  cancelled: 'from-rose-50 to-white dark:from-rose-950/30 dark:to-card',
};

interface LineItem {
  id: string;
  material: string;
  qty: string;
  unit: string;
  rate: string;
  amount: number;
}

interface POForm {
  vendor: string;
  project: string;
  date: string;
  notes: string;
  lineItems: LineItem[];
}

const createEmptyLineItem = (): LineItem => ({
  id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
  material: '',
  qty: '',
  unit: '',
  rate: '',
  amount: 0,
});

const emptyForm: POForm = {
  vendor: '',
  project: '',
  date: new Date().toISOString().split('T')[0],
  notes: '',
  lineItems: [createEmptyLineItem()],
};

export default function PurchaseOrdersPage() {
  const [initialLoading, setInitialLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [viewToggle, setViewToggle] = useState<ViewToggle>('card');

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);
  const [selectedPO, setSelectedPO] = useState<typeof mockPurchaseOrders[0] | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [form, setForm] = useState<POForm>(emptyForm);

  const filtered = mockPurchaseOrders.filter((po) => {
    const matchSearch = po.id.toLowerCase().includes(search.toLowerCase()) || po.vendor.toLowerCase().includes(search.toLowerCase()) || po.project.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || po.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalValue = mockPurchaseOrders.filter(po => po.status !== 'cancelled').reduce((s, po) => s + po.totalAmount, 0);
  const pendingCount = mockPurchaseOrders.filter(po => po.status === 'approved').length;
  const deliveredCount = mockPurchaseOrders.filter(po => po.status === 'delivered').length;

  const handleCardClick = (po: typeof mockPurchaseOrders[0]) => {
    setSelectedPO(po);
    setViewMode('detail');
  };

  const handleCreate = () => {
    setForm(emptyForm);
    setViewMode('add');
  };

  const handleEdit = (po: typeof mockPurchaseOrders[0]) => {
    setSelectedPO(po);
    setForm({
      vendor: po.vendorId,
      project: po.project,
      date: po.date,
      notes: po.notes,
      lineItems: po.items.map((item, i) => ({
        id: `item-${i}-${Date.now()}`,
        material: item.material,
        qty: String(item.qty),
        unit: item.unit,
        rate: String(item.rate),
        amount: item.amount,
      })),
    });
    setViewMode('edit');
  };

  const handleBack = () => {
    setViewMode('list');
    setSelectedPO(null);
  };

  const addLineItem = () => {
    setForm({ ...form, lineItems: [...form.lineItems, createEmptyLineItem()] });
  };

  const cloneLineItem = (index: number) => {
    const item = form.lineItems[index];
    const cloned = { ...item, id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 9)}` };
    const newItems = [...form.lineItems];
    newItems.splice(index + 1, 0, cloned);
    setForm({ ...form, lineItems: newItems });
  };

  const removeLineItem = (index: number) => {
    if (form.lineItems.length <= 1) return;
    const newItems = form.lineItems.filter((_, i) => i !== index);
    setForm({ ...form, lineItems: newItems });
  };

  const updateLineItem = (index: number, field: keyof LineItem, value: string) => {
    const newItems = [...form.lineItems];
    newItems[index] = { ...newItems[index], [field]: value };
    if (field === 'qty' || field === 'rate') {
      const qty = parseFloat(field === 'qty' ? value : newItems[index].qty) || 0;
      const rate = parseFloat(field === 'rate' ? value : newItems[index].rate) || 0;
      newItems[index].amount = qty * rate;
    }
    if (field === 'material') {
      const mat = mockMaterials.find(m => m.name === value);
      if (mat) {
        newItems[index].unit = mat.unit;
        newItems[index].rate = String(mat.standardRate);
        const qty = parseFloat(newItems[index].qty) || 0;
        newItems[index].amount = qty * mat.standardRate;
      }
    }
    setForm({ ...form, lineItems: newItems });
  };

  const formTotal = form.lineItems.reduce((s, item) => s + item.amount, 0);

  // ── DETAIL VIEW ──
  if (viewMode === 'detail' && selectedPO) {
    const po = selectedPO;
    const StatusIcon = statusIcons[po.status] || Clock;

    return (
      <div className="animate-fade-in space-y-6">
        {initialLoading && <PageLoader />}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={handleBack}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold tracking-tight font-mono">{po.id}</h1>
                <Badge className={statusColors[po.status]} variant="outline">
                  <StatusIcon className="w-3 h-3 mr-1" />
                  {po.status.charAt(0).toUpperCase() + po.status.slice(1)}
                </Badge>
              </div>
              <p className="text-muted-foreground mt-1">{po.vendor} &middot; {po.project}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm"><Printer className="w-4 h-4 mr-2" />Print</Button>
            <Button variant="outline" size="sm"><Download className="w-4 h-4 mr-2" />Download</Button>
            <Button size="sm" onClick={() => handleEdit(po)}><Edit className="w-4 h-4 mr-2" />Edit</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/30"><Truck className="w-5 h-5 text-blue-600" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Vendor</p>
                  <p className="font-semibold text-sm">{po.vendor}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30"><Package className="w-5 h-5 text-amber-600" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Project</p>
                  <p className="font-semibold text-sm">{po.project}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30"><IndianRupee className="w-5 h-5 text-emerald-600" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Total Amount</p>
                  <p className="font-bold text-lg">{'\u20B9'}{po.totalAmount.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950/30"><Clock className="w-5 h-5 text-slate-600" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Order Date</p>
                  <p className="font-semibold text-sm">{po.date}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Line Items</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs font-medium text-muted-foreground">#</TableHead>
                  <TableHead className="text-xs font-medium text-muted-foreground">Material</TableHead>
                  <TableHead className="text-xs font-medium text-muted-foreground text-right">Qty</TableHead>
                  <TableHead className="text-xs font-medium text-muted-foreground">Unit</TableHead>
                  <TableHead className="text-xs font-medium text-muted-foreground text-right">Rate</TableHead>
                  <TableHead className="text-xs font-medium text-muted-foreground text-right">Amount</TableHead>
                  <TableHead className="text-xs font-medium text-muted-foreground text-right">Received</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {po.items.map((item, i) => (
                  <TableRow key={i}>
                    <TableCell className="text-sm text-muted-foreground">{i + 1}</TableCell>
                    <TableCell className="font-medium text-sm">{item.material}</TableCell>
                    <TableCell className="text-sm text-right">{item.qty.toLocaleString()}</TableCell>
                    <TableCell className="text-sm">{item.unit}</TableCell>
                    <TableCell className="text-sm text-right">{'\u20B9'}{item.rate.toLocaleString()}</TableCell>
                    <TableCell className="text-sm text-right font-medium">{'\u20B9'}{item.amount.toLocaleString()}</TableCell>
                    <TableCell className="text-sm text-right">
                      {item.received > 0 ? (
                        <Badge variant="outline" className="text-xs bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400">{item.received} received</Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400">Pending</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="bg-muted/30 font-semibold">
                  <TableCell colSpan={5} className="text-sm text-right">Total</TableCell>
                  <TableCell className="text-sm text-right">{'\u20B9'}{po.totalAmount.toLocaleString()}</TableCell>
                  <TableCell></TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {po.notes && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{po.notes}</p>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // ── ADD/EDIT FORM ──
  if (viewMode === 'add' || viewMode === 'edit') {
    const isEditing = viewMode === 'edit';
    const title = isEditing ? `Edit ${selectedPO?.id}` : 'Create Purchase Order';
    const subtitle = isEditing ? 'Update purchase order details' : 'Create a new purchase order for materials';

    return (
      <div className="animate-fade-in space-y-6">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={handleBack}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            <p className="text-muted-foreground">{subtitle}</p>
          </div>
        </div>

        {/* Header Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Order Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label>Vendor</Label>
                <Select value={form.vendor} onValueChange={(v) => setForm({ ...form, vendor: v })}>
                  <SelectTrigger><SelectValue placeholder="Select vendor" /></SelectTrigger>
                  <SelectContent>
                    {mockVendors.filter(v => v.isActive).map(v => (
                      <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Project</Label>
                <Select value={form.project} onValueChange={(v) => setForm({ ...form, project: v })}>
                  <SelectTrigger><SelectValue placeholder="Select project" /></SelectTrigger>
                  <SelectContent>
                    {['Sunrise Towers', 'Green Valley Phase 2', 'Metro Heights', 'Lake View Residency', 'Royal Enclave'].map(p => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>PO Date</Label>
                <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Line Items Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Line Items</CardTitle>
              <Badge variant="outline" className="text-xs">{form.lineItems.length} item{form.lineItems.length !== 1 ? 's' : ''}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Column Headers */}
            <div className="hidden md:grid grid-cols-12 gap-3 px-1">
              <div className="col-span-4 text-xs font-medium text-muted-foreground">Material</div>
              <div className="col-span-2 text-xs font-medium text-muted-foreground">Quantity</div>
              <div className="col-span-2 text-xs font-medium text-muted-foreground">Unit</div>
              <div className="col-span-2 text-xs font-medium text-muted-foreground">Rate ({'\u20B9'})</div>
              <div className="col-span-1 text-xs font-medium text-muted-foreground text-right">Amount</div>
              <div className="col-span-1"></div>
            </div>

            {form.lineItems.map((item, index) => (
              <div key={item.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start p-3 rounded-lg bg-muted/20 border border-muted/50 hover:border-muted transition-colors">
                <div className="md:col-span-4">
                  <Label className="text-xs md:hidden mb-1 block">Material</Label>
                  <Select value={item.material} onValueChange={(v) => updateLineItem(index, 'material', v)}>
                    <SelectTrigger><SelectValue placeholder="Select material" /></SelectTrigger>
                    <SelectContent>
                      {mockMaterials.map(m => (
                        <SelectItem key={m.id} value={m.name}>{m.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2">
                  <Label className="text-xs md:hidden mb-1 block">Quantity</Label>
                  <Input type="number" placeholder="0" value={item.qty} onChange={(e) => updateLineItem(index, 'qty', e.target.value)} />
                </div>
                <div className="md:col-span-2">
                  <Label className="text-xs md:hidden mb-1 block">Unit</Label>
                  <Input placeholder="pcs" value={item.unit} onChange={(e) => updateLineItem(index, 'unit', e.target.value)} className="bg-muted/50" />
                </div>
                <div className="md:col-span-2">
                  <Label className="text-xs md:hidden mb-1 block">Rate</Label>
                  <Input type="number" placeholder="0" value={item.rate} onChange={(e) => updateLineItem(index, 'rate', e.target.value)} />
                </div>
                <div className="md:col-span-1">
                  <Label className="text-xs md:hidden mb-1 block">Amount</Label>
                  <div className="h-9 flex items-center justify-end text-sm font-semibold bg-muted/30 rounded-md px-3">
                    {'\u20B9'}{item.amount.toLocaleString()}
                  </div>
                </div>
                <div className="md:col-span-1 flex items-center justify-end gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-blue-600" onClick={() => cloneLineItem(index)} title="Clone row">
                    <Copy className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-rose-600 disabled:opacity-30" onClick={() => removeLineItem(index)} disabled={form.lineItems.length <= 1} title="Remove row">
                    <Minus className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            ))}

            <Button variant="outline" onClick={addLineItem} className="w-full border-dashed">
              <Plus className="w-4 h-4 mr-2" />Add Row
            </Button>

            <Separator />

            {/* Running Total */}
            <div className="flex items-center justify-between bg-muted/30 rounded-lg p-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Amount</p>
                <p className="text-xs text-muted-foreground">{form.lineItems.length} line item{form.lineItems.length !== 1 ? 's' : ''}</p>
              </div>
              <p className="text-2xl font-bold">{'\u20B9'}{formTotal.toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>

        {/* Notes */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Notes & Remarks</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea placeholder="Add any notes or remarks for this purchase order..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} />
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex items-center justify-between">
          <Button variant="outline" onClick={handleBack}>
            Cancel
          </Button>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={handleBack}>
              <Clock className="w-4 h-4 mr-2" />Save Draft
            </Button>
            <Button onClick={handleBack}>
              <CheckCircle2 className="w-4 h-4 mr-2" />Submit PO
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ── LIST VIEW ──
  return (
    <div className="animate-fade-in space-y-6">
      {initialLoading && <PageLoader />}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Purchase Orders</h1>
          <p className="text-muted-foreground">Create and track purchase orders to vendors</p>
        </div>
        <Button onClick={handleCreate}><Plus className="w-4 h-4 mr-2" />Create PO</Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total POs</p>
                <p className="text-xl font-bold">{mockPurchaseOrders.length}</p>
              </div>
              <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/30"><Truck className="w-5 h-5 text-blue-600" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Value</p>
                <p className="text-xl font-bold">{'\u20B9'}{(totalValue / 100000).toFixed(1)}L</p>
              </div>
              <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30"><IndianRupee className="w-5 h-5 text-emerald-600" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Pending Delivery</p>
                <p className="text-xl font-bold text-amber-600">{pendingCount}</p>
              </div>
              <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30"><Clock className="w-5 h-5 text-amber-600" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Delivered</p>
                <p className="text-xl font-bold text-emerald-600">{deliveredCount}</p>
              </div>
              <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30"><CheckCircle2 className="w-5 h-5 text-emerald-600" /></div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters & View Toggle */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search POs..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[150px]"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="partial">Partial</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex items-center border rounded-lg">
          <Button variant={viewToggle === 'card' ? 'secondary' : 'ghost'} size="icon" className="rounded-r-none" onClick={() => setViewToggle('card')}>
            <LayoutGrid className="w-4 h-4" />
          </Button>
          <Button variant={viewToggle === 'table' ? 'secondary' : 'ghost'} size="icon" className="rounded-l-none" onClick={() => setViewToggle('table')}>
            <List className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* ── CARDS VIEW ── */}
      {viewToggle === 'card' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((po) => {
            const StatusIcon = statusIcons[po.status] || Clock;
            return (
              <Card
                key={po.id}
                className={`bg-gradient-to-br ${statusGradients[po.status]} hover:shadow-md transition-all cursor-pointer border`}
                onClick={() => handleCardClick(po)}
              >
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm">{po.id}</span>
                    </div>
                    <Badge className={statusColors[po.status]} variant="outline">
                      <StatusIcon className="w-3 h-3 mr-1" />
                      {po.status.charAt(0).toUpperCase() + po.status.slice(1)}
                    </Badge>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-muted-foreground shrink-0" />
                      <span className="text-sm font-medium truncate">{po.vendor}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-muted-foreground shrink-0" />
                      <span className="text-sm text-muted-foreground truncate">{po.project}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-muted-foreground shrink-0" />
                      <span className="text-sm text-muted-foreground">{po.date}</span>
                    </div>
                  </div>

                  <Separator className="my-3" />

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-lg font-bold">{'\u20B9'}{po.totalAmount.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">{po.items.length} item{po.items.length !== 1 ? 's' : ''}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); }}><Eye className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); }}><Download className="w-4 h-4" /></Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* ── TABLE VIEW ── */}
      {viewToggle === 'table' && (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs font-medium text-muted-foreground">PO Number</TableHead>
                  <TableHead className="text-xs font-medium text-muted-foreground">Vendor</TableHead>
                  <TableHead className="text-xs font-medium text-muted-foreground">Project</TableHead>
                  <TableHead className="text-xs font-medium text-muted-foreground">Date</TableHead>
                  <TableHead className="text-xs font-medium text-muted-foreground text-right">Items</TableHead>
                  <TableHead className="text-xs font-medium text-muted-foreground text-right">Amount</TableHead>
                  <TableHead className="text-xs font-medium text-muted-foreground">Status</TableHead>
                  <TableHead className="text-xs font-medium text-muted-foreground w-28">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((po) => {
                  const StatusIcon = statusIcons[po.status] || Clock;
                  return (
                    <TableRow key={po.id} className="cursor-pointer hover:bg-muted/30 transition-colors" onClick={() => handleCardClick(po)}>
                      <TableCell className="font-mono font-medium text-sm">{po.id}</TableCell>
                      <TableCell className="text-sm">{po.vendor}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{po.project}</TableCell>
                      <TableCell className="text-sm">{po.date}</TableCell>
                      <TableCell className="text-sm text-right">{po.items.length}</TableCell>
                      <TableCell className="text-sm text-right font-medium">{'\u20B9'}{po.totalAmount.toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge className={statusColors[po.status]} variant="outline">
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {po.status.charAt(0).toUpperCase() + po.status.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); }}><Eye className="w-3.5 h-3.5" /></Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); }}><Printer className="w-3.5 h-3.5" /></Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); }}><Download className="w-3.5 h-3.5" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
