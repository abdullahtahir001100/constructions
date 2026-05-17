'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { mockVouchers } from '@/lib/mock-data';
import { PageLoader } from '@/components/ui/page-loader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { Receipt, Plus, Search, IndianRupee, Calendar, CircleCheck as CheckCircle2, Clock, Circle as XCircle, FileText, ArrowUpRight, ArrowDownRight, ArrowRightLeft, Printer, Download, CreditCard as Edit, Eye, Trash2, ArrowLeft, Minus, Save, RotateCcw, Zap, LayoutGrid, List } from 'lucide-react';

// ---------- Types ----------

type VoucherType = 'payment' | 'receipt' | 'journal' | 'contra';
type VoucherStatus = 'approved' | 'pending' | 'rejected' | 'draft';
type ViewMode = 'list' | 'detail' | 'add' | 'edit';

interface LineItem {
  id: string;
  account: string;
  particular: string;
  debit: number;
  credit: number;
}

interface Voucher {
  id: string;
  type: VoucherType;
  date: string;
  payee: string;
  amount: number;
  status: VoucherStatus;
  project: string;
  description: string;
  items: { account: string; particular: string; debit: number; credit: number }[];
}

// ---------- Color Maps ----------

const typeColors: Record<string, string> = {
  payment: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400',
  receipt: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  journal: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400',
  contra: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
};

const statusColors: Record<string, string> = {
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  pending: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400',
  draft: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-950/30 dark:text-slate-400',
};

const statusIcons: Record<string, React.ReactNode> = {
  approved: <CheckCircle2 className="w-4 h-4 text-emerald-600" />,
  pending: <Clock className="w-4 h-4 text-amber-600" />,
  rejected: <XCircle className="w-4 h-4 text-rose-600" />,
  draft: <FileText className="w-4 h-4 text-slate-600" />,
};

const typeLabels: Record<string, string> = {
  payment: 'Payment Voucher',
  receipt: 'Receipt Voucher',
  journal: 'Journal Voucher',
  contra: 'Contra Voucher',
};

const accounts = [
  'Cash', 'Bank - SBI', 'Accounts Receivable', 'Inventory - Materials',
  'Advance to Suppliers', 'Accounts Payable', 'Statutory Dues', 'Employee Dues',
  'Plot Sales', 'Other Income', 'Material Purchase', 'Labour Cost',
  'Site Overhead', 'Admin Expenses', 'Salary & Wages', 'Capital', 'Retained Earnings',
];

const projects = ['Sunrise Towers', 'Green Valley Phase 2', 'Metro Heights', 'Lake View Residency', 'Royal Enclave'];

// ---------- Helper ----------

function fmt(n: number) {
  return '\u20B9' + n.toLocaleString('en-IN');
}

function emptyLineItem(): LineItem {
  return { id: crypto.randomUUID(), account: '', particular: '', debit: 0, credit: 0 };
}

function cloneLineItem(src: LineItem): LineItem {
  return { ...src, id: crypto.randomUUID() };
}

// ---------- Zod Schema ----------

const voucherSchema = z.object({
  type: z.enum(['payment', 'receipt', 'journal', 'contra']),
  date: z.string().min(1, 'Date is required'),
  payee: z.string().min(1, 'Payee / Party is required'),
  project: z.string().min(1, 'Project is required'),
  description: z.string().optional(),
}).refine(() => {
  // Line items balance validation is handled inline in the UI
  return true;
}, { message: 'Debits must equal credits' });

type VoucherFormData = z.infer<typeof voucherSchema>;

// ---------- Component ----------

export default function VouchersPage() {
  const [initialLoading, setInitialLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedVoucher, setSelectedVoucher] = useState<Voucher | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [displayMode, setDisplayMode] = useState<'card' | 'table'>('card');

  // Form state
  const [formType, setFormType] = useState<VoucherType>('payment');
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
  const [formPayee, setFormPayee] = useState('');
  const [formProject, setFormProject] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formLineItems, setFormLineItems] = useState<LineItem[]>([emptyLineItem(), emptyLineItem()]);
  const [formStep, setFormStep] = useState(1); // 1, 2, or 3

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<VoucherFormData>({
    resolver: zodResolver(voucherSchema),
    defaultValues: {
      type: 'payment',
      date: new Date().toISOString().split('T')[0],
      payee: '',
      project: '',
      description: '',
    },
  });

  // ---------- Derived ----------

  const vouchers: Voucher[] = mockVouchers as Voucher[];

  const filtered = vouchers.filter((v) => {
    const matchSearch = v.id.toLowerCase().includes(search.toLowerCase()) || v.payee.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === 'all' || v.type === typeFilter;
    const matchStatus = statusFilter === 'all' || v.status === statusFilter;
    return matchSearch && matchType && matchStatus;
  });

  const totalPayment = vouchers.filter(v => v.type === 'payment' && v.status === 'approved').reduce((s, v) => s + v.amount, 0);
  const totalReceipt = vouchers.filter(v => v.type === 'receipt' && v.status === 'approved').reduce((s, v) => s + v.amount, 0);
  const pendingCount = vouchers.filter(v => v.status === 'pending').length;

  const totalDebit = formLineItems.reduce((s, li) => s + (li.debit || 0), 0);
  const totalCredit = formLineItems.reduce((s, li) => s + (li.credit || 0), 0);

  // ---------- Handlers ----------

  function openDetail(v: Voucher) {
    setSelectedVoucher(v);
    setViewMode('detail');
  }

  function openCreate() {
    setFormType('payment');
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormPayee('');
    setFormProject('');
    setFormDescription('');
    setFormLineItems([emptyLineItem(), emptyLineItem()]);
    setFormStep(1);
    reset({
      type: 'payment',
      date: new Date().toISOString().split('T')[0],
      payee: '',
      project: '',
      description: '',
    });
    setViewMode('add');
  }

  function openEdit(v: Voucher) {
    setFormType(v.type);
    setFormDate(v.date);
    setFormPayee(v.payee);
    setFormProject(v.project);
    setFormDescription(v.description);
    setFormLineItems(v.items.map(item => ({ id: crypto.randomUUID(), ...item })));
    setSelectedVoucher(v);
    reset({
      type: v.type,
      date: v.date,
      payee: v.payee,
      project: v.project,
      description: v.description,
    });
    setViewMode('edit');
  }

  function addLineItem() {
    setFormLineItems(prev => [...prev, emptyLineItem()]);
  }

  function removeLineItem(id: string) {
    setFormLineItems(prev => prev.length > 1 ? prev.filter(li => li.id !== id) : prev);
  }

  function cloneRow(id: string) {
    setFormLineItems(prev => {
      const idx = prev.findIndex(li => li.id === id);
      if (idx === -1) return prev;
      const cloned = cloneLineItem(prev[idx]);
      const next = [...prev];
      next.splice(idx + 1, 0, cloned);
      return next;
    });
  }

  function updateLineItem(id: string, field: keyof LineItem, value: string | number) {
    setFormLineItems(prev => prev.map(li => li.id === id ? { ...li, [field]: value } : li));
  }

  function handleSaveDraft() {
    setViewMode('list');
  }

  function onFormSubmit(data: VoucherFormData) {
    setViewMode('list');
  }

  function quickAddLineItems() {
    const commonAccounts = ['Cash', 'Bank - SBI', 'Accounts Receivable', 'Accounts Payable'];
    setFormLineItems(commonAccounts.map(a => ({ id: crypto.randomUUID(), account: a, particular: '', debit: 0, credit: 0 })));
  }

  function resetForm() {
    setFormType('payment');
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormPayee('');
    setFormProject('');
    setFormDescription('');
    setFormLineItems([emptyLineItem(), emptyLineItem()]);
    setFormStep(1);
    reset({
      type: 'payment',
      date: new Date().toISOString().split('T')[0],
      payee: '',
      project: '',
      description: '',
    });
  }

  // ---------- Render: List ----------

  if (viewMode === 'list') {
    return (
      <div className="max-w-full space-y-6 animate-fade-in">
        {initialLoading && <PageLoader />}
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Vouchers</h1>
            <p className="text-muted-foreground">Create and manage financial vouchers</p>
          </div>
          <Button onClick={openCreate}>
            <Plus className="w-4 h-4 mr-2" />Create Voucher
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Total Payments</p>
                  <p className="text-xl font-bold">{fmt(totalPayment)}</p>
                </div>
                <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/30">
                  <IndianRupee className="w-5 h-5 text-rose-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Total Receipts</p>
                  <p className="text-xl font-bold">{fmt(totalReceipt)}</p>
                </div>
                <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
                  <IndianRupee className="w-5 h-5 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Pending Approval</p>
                  <p className="text-xl font-bold">{pendingCount}</p>
                </div>
                <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30">
                  <Clock className="w-5 h-5 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Total Vouchers</p>
                  <p className="text-xl font-bold">{vouchers.length}</p>
                </div>
                <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/30">
                  <Receipt className="w-5 h-5 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search vouchers..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[150px]"><SelectValue placeholder="Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="payment">Payment</SelectItem>
              <SelectItem value="receipt">Receipt</SelectItem>
              <SelectItem value="journal">Journal</SelectItem>
              <SelectItem value="contra">Contra</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center border rounded-lg">
            <Button variant={displayMode === 'card' ? 'secondary' : 'ghost'} size="icon" className="rounded-r-none" onClick={() => setDisplayMode('card')}>
              <LayoutGrid className="w-4 h-4" />
            </Button>
            <Button variant={displayMode === 'table' ? 'secondary' : 'ghost'} size="icon" className="rounded-l-none" onClick={() => setDisplayMode('table')}>
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Voucher Cards / Table */}
        {displayMode === 'card' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((v) => (
            <Card
              key={v.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => openDetail(v)}
            >
              <CardContent className="p-4 space-y-3">
                {/* Top row: ID + Type badge */}
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">{v.id}</span>
                  <Badge className={typeColors[v.type]} variant="outline">{v.type}</Badge>
                </div>

                {/* Date */}
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{v.date}</span>
                </div>

                {/* Payee */}
                <div className="text-sm font-medium truncate">{v.payee || '-'}</div>

                {/* Project badge */}
                {v.project && (
                  <Badge variant="secondary" className="text-xs">{v.project}</Badge>
                )}

                {/* Amount + Status row */}
                <div className="flex items-center justify-between pt-1">
                  <Badge className={statusColors[v.status]} variant="outline">
                    <span className="flex items-center gap-1">
                      {statusIcons[v.status]}
                      <span className="capitalize">{v.status}</span>
                    </span>
                  </Badge>
                  <span className="text-lg font-bold">{fmt(v.amount)}</span>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-1 pt-1 border-t" onClick={(e) => e.stopPropagation()}>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openDetail(v)}>
                    <Eye className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(v)}>
                    <Edit className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        ) : (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="text-xs font-medium">Voucher ID</TableHead>
                    <TableHead className="text-xs font-medium">Type</TableHead>
                    <TableHead className="text-xs font-medium">Date</TableHead>
                    <TableHead className="text-xs font-medium">Payee</TableHead>
                    <TableHead className="text-xs font-medium">Project</TableHead>
                    <TableHead className="text-xs font-medium text-right">Amount</TableHead>
                    <TableHead className="text-xs font-medium">Status</TableHead>
                    <TableHead className="text-xs font-medium w-24">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((v) => (
                    <TableRow key={v.id} className="cursor-pointer hover:bg-muted/30" onClick={() => openDetail(v)}>
                      <TableCell className="font-mono font-medium text-sm">{v.id}</TableCell>
                      <TableCell><Badge className={typeColors[v.type]} variant="outline">{v.type}</Badge></TableCell>
                      <TableCell className="text-sm">{v.date}</TableCell>
                      <TableCell className="text-sm font-medium">{v.payee || '-'}</TableCell>
                      <TableCell className="text-sm">{v.project || '-'}</TableCell>
                      <TableCell className="text-sm text-right font-bold">{fmt(v.amount)}</TableCell>
                      <TableCell>
                        <Badge className={statusColors[v.status]} variant="outline">
                          <span className="flex items-center gap-1">
                            {statusIcons[v.status]}
                            <span className="capitalize">{v.status}</span>
                          </span>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openDetail(v)}><Eye className="w-3.5 h-3.5" /></Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(v)}><Edit className="w-3.5 h-3.5" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // ---------- Render: Detail ----------

  if (viewMode === 'detail' && selectedVoucher) {
    const v = selectedVoucher;
    return (
      <div className="space-y-6 animate-fade-in">
        {initialLoading && <PageLoader />}
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => setViewMode('list')}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold tracking-tight">{v.id}</h1>
                <Badge className={typeColors[v.type]} variant="outline">{typeLabels[v.type]}</Badge>
                <Badge className={statusColors[v.status]} variant="outline">
                  <span className="flex items-center gap-1">
                    {statusIcons[v.status]}
                    <span className="capitalize">{v.status}</span>
                  </span>
                </Badge>
              </div>
              <p className="text-muted-foreground mt-1">{v.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm"><Printer className="w-4 h-4 mr-2" />Print</Button>
            <Button variant="outline" size="sm"><Download className="w-4 h-4 mr-2" />Download</Button>
            {v.status === 'pending' && (
              <>
                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700"><CheckCircle2 className="w-4 h-4 mr-2" />Approve</Button>
                <Button size="sm" variant="destructive"><XCircle className="w-4 h-4 mr-2" />Reject</Button>
              </>
            )}
            <Button size="sm" onClick={() => openEdit(v)}><Edit className="w-4 h-4 mr-2" />Edit</Button>
          </div>
        </div>

        {/* Voucher Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground font-medium flex items-center gap-2">
                <Calendar className="w-4 h-4" />Date
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-semibold">{v.date}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground font-medium flex items-center gap-2">
                <ArrowUpRight className="w-4 h-4" />Party / Payee
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-semibold">{v.payee || 'N/A'}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground font-medium flex items-center gap-2">
                <FileText className="w-4 h-4" />Project
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-semibold">{v.project || 'N/A'}</p>
            </CardContent>
          </Card>
        </div>

        {/* Amount Summary */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Voucher Amount</p>
                <p className="text-3xl font-bold">{fmt(v.amount)}</p>
              </div>
              <div className="p-3 rounded-xl bg-muted/50">
                <IndianRupee className="w-8 h-8 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Line Items */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Line Items</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableHead className="text-xs font-medium">Account</TableHead>
                  <TableHead className="text-xs font-medium">Particular</TableHead>
                  <TableHead className="text-xs font-medium text-right">Debit</TableHead>
                  <TableHead className="text-xs font-medium text-right">Credit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {v.items.map((item, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="font-medium text-sm">{item.account}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{item.particular}</TableCell>
                    <TableCell className="text-sm font-medium text-right">
                      {item.debit > 0 ? fmt(item.debit) : '-'}
                    </TableCell>
                    <TableCell className="text-sm font-medium text-right">
                      {item.credit > 0 ? fmt(item.credit) : '-'}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="bg-muted/30 font-semibold">
                  <TableCell colSpan={2} className="text-sm">Total</TableCell>
                  <TableCell className="text-sm text-right">{fmt(v.items.reduce((s, i) => s + i.debit, 0))}</TableCell>
                  <TableCell className="text-sm text-right">{fmt(v.items.reduce((s, i) => s + i.credit, 0))}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Description */}
        {v.description && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{v.description}</p>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // ---------- Render: Create / Edit ----------

  const isEdit = viewMode === 'edit';
  const title = isEdit ? 'Edit Voucher' : 'Create New Voucher';
  const isBalanced = totalDebit === totalCredit && totalDebit > 0;
  const balanceDiff = Math.abs(totalDebit - totalCredit);
  const balancePercent = totalDebit + totalCredit > 0 ? Math.min(100, (1 - balanceDiff / Math.max(totalDebit, totalCredit)) * 100) : 0;

  // Voucher type card config
  const voucherTypeCards = [
    { value: 'payment' as VoucherType, label: 'Payment', desc: 'Money going out', icon: ArrowUpRight, theme: 'rose' },
    { value: 'receipt' as VoucherType, label: 'Receipt', desc: 'Money coming in', icon: ArrowDownRight, theme: 'emerald' },
    { value: 'journal' as VoucherType, label: 'Journal', desc: 'General entry', icon: FileText, theme: 'blue' },
    { value: 'contra' as VoucherType, label: 'Contra', desc: 'Between accounts', icon: ArrowRightLeft, theme: 'amber' },
  ];

  const steps = [
    { num: 1, label: 'Voucher Type & Basic Info' },
    { num: 2, label: 'Line Items' },
    { num: 3, label: 'Review & Submit' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {initialLoading && <PageLoader />}
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => setViewMode('list')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            <p className="text-muted-foreground">
              {isEdit ? `Editing ${selectedVoucher?.id}` : 'Fill in the details to create a new voucher'}
            </p>
          </div>
        </div>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center justify-center py-4">
        <div className="flex items-center gap-0 w-full max-w-2xl">
          {steps.map((step, idx) => (
            <div key={step.num} className="flex items-center flex-1 last:flex-none">
              <button
                type="button"
                onClick={() => setFormStep(step.num)}
                className="flex flex-col items-center gap-1.5 group"
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 border-2 ${
                    formStep === step.num
                      ? 'bg-primary text-primary-foreground border-primary scale-110 shadow-lg shadow-primary/25'
                      : formStep > step.num
                      ? 'bg-primary/10 text-primary border-primary/30'
                      : 'bg-muted text-muted-foreground border-muted-foreground/20'
                  }`}
                >
                  {formStep > step.num ? <CheckCircle2 className="w-5 h-5" /> : step.num}
                </div>
                <span
                  className={`text-xs font-medium transition-colors ${
                    formStep === step.num ? 'text-primary' : 'text-muted-foreground'
                  }`}
                >
                  {step.label}
                </span>
              </button>
              {idx < steps.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-4 mb-5 transition-colors duration-300 ${
                    formStep > step.num ? 'bg-primary' : 'bg-muted-foreground/20'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Form Content */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left Column - Form Steps */}
        <div className="xl:col-span-2 space-y-6">

          {/* Step 1: Voucher Type & Basic Info */}
          {formStep === 1 && (
            <div className="space-y-6 animate-fade-in">
              {/* Voucher Type Cards */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-primary" />
                    Select Voucher Type
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {voucherTypeCards.map((vt) => {
                      const isSelected = formType === vt.value;
                      const themeClasses: Record<string, { bg: string; border: string; iconBg: string; iconText: string; selectedShadow: string }> = {
                        rose: { bg: 'bg-rose-50 dark:bg-rose-950/20', border: 'border-rose-200 dark:border-rose-800/30', iconBg: 'bg-rose-100 dark:bg-rose-900/40', iconText: 'text-rose-600 dark:text-rose-400', selectedShadow: 'shadow-rose-200/50 dark:shadow-rose-900/30' },
                        emerald: { bg: 'bg-emerald-50 dark:bg-emerald-950/20', border: 'border-emerald-200 dark:border-emerald-800/30', iconBg: 'bg-emerald-100 dark:bg-emerald-900/40', iconText: 'text-emerald-600 dark:text-emerald-400', selectedShadow: 'shadow-emerald-200/50 dark:shadow-emerald-900/30' },
                        blue: { bg: 'bg-blue-50 dark:bg-blue-950/20', border: 'border-blue-200 dark:border-blue-800/30', iconBg: 'bg-blue-100 dark:bg-blue-900/40', iconText: 'text-blue-600 dark:text-blue-400', selectedShadow: 'shadow-blue-200/50 dark:shadow-blue-900/30' },
                        amber: { bg: 'bg-amber-50 dark:bg-amber-950/20', border: 'border-amber-200 dark:border-amber-800/30', iconBg: 'bg-amber-100 dark:bg-amber-900/40', iconText: 'text-amber-600 dark:text-amber-400', selectedShadow: 'shadow-amber-200/50 dark:shadow-amber-900/30' },
                      };
                      const tc = themeClasses[vt.theme];
                      return (
                        <button
                          key={vt.value}
                          type="button"
                          onClick={() => setFormType(vt.value)}
                          className={`relative p-4 rounded-xl border-2 transition-all duration-200 text-left hover:scale-[1.02] active:scale-[0.98] ${
                            isSelected
                              ? `border-primary ${tc.selectedShadow} shadow-md scale-[1.02]`
                              : `${tc.bg} ${tc.border} hover:shadow-sm`
                          }`}
                        >
                          {isSelected && (
                            <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                              <CheckCircle2 className="w-3 h-3 text-primary-foreground" />
                            </div>
                          )}
                          <div className={`w-10 h-10 rounded-lg ${tc.iconBg} flex items-center justify-center mb-3`}>
                            <vt.icon className={`w-5 h-5 ${tc.iconText}`} />
                          </div>
                          <p className="font-semibold text-sm">{vt.label}</p>
                          <p className={`text-xs mt-0.5 ${isSelected ? 'text-muted-foreground' : 'text-muted-foreground/70'}`}>{vt.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Basic Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary" />
                    Basic Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Date</Label>
                      <Input type="date" {...register('date')} className="h-10" />
                      {errors.date && <p className="text-xs text-destructive">{errors.date.message}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Payee / Party</Label>
                      <Input placeholder="Enter party name" {...register('payee')} className="h-10" />
                      {errors.payee && <p className="text-xs text-destructive">{errors.payee.message}</p>}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Project</Label>
                      <Select onValueChange={(v) => setValue('project', v)} defaultValue={formProject || undefined}>
                        <SelectTrigger className="h-10"><SelectValue placeholder="Select project" /></SelectTrigger>
                        <SelectContent>
                          {projects.map(p => (
                            <SelectItem key={p} value={p}>{p}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.project && <p className="text-xs text-destructive">{errors.project.message}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Description</Label>
                      <Input placeholder="Voucher description..." {...register('description')} className="h-10" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Step 1 navigation */}
              <div className="flex justify-end">
                <Button onClick={() => setFormStep(2)} className="gap-2">
                  Next: Line Items <ArrowUpRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Line Items */}
          {formStep === 2 && (
            <div className="space-y-6 animate-fade-in">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-4">
                  <div className="flex items-center gap-3">
                    <CardTitle className="text-base">Line Items</CardTitle>
                    <Badge variant="secondary" className="text-xs font-normal">{formLineItems.length} rows</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={quickAddLineItems} className="gap-1.5 text-xs">
                      <Zap className="w-3.5 h-3.5" />Quick Add
                    </Button>
                    <Button variant="outline" size="sm" onClick={addLineItem} className="gap-1.5">
                      <Plus className="w-3.5 h-3.5" />Add Row
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {/* Running Total Bar */}
                  <div className="flex items-center justify-between px-4 py-2.5 bg-muted/30 border-b">
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-muted-foreground">Total Debit:</span>
                        <span className="text-sm font-bold text-rose-600">{fmt(totalDebit)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-muted-foreground">Total Credit:</span>
                        <span className="text-sm font-bold text-emerald-600">{fmt(totalCredit)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-medium ${isBalanced ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {isBalanced ? 'Balanced' : `Diff: ${fmt(balanceDiff)}`}
                      </span>
                      {isBalanced && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                    </div>
                  </div>

                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50 hover:bg-muted/50">
                        <TableHead className="text-xs font-medium w-[200px]">Account</TableHead>
                        <TableHead className="text-xs font-medium">Particular</TableHead>
                        <TableHead className="text-xs font-medium text-right w-[140px] text-rose-600">
                          <span className="flex items-center justify-end gap-1">
                            <span className="w-2 h-2 rounded-full bg-rose-500" />
                            Debit
                          </span>
                        </TableHead>
                        <TableHead className="text-xs font-medium text-right w-[140px] text-emerald-600">
                          <span className="flex items-center justify-end gap-1">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            Credit
                          </span>
                        </TableHead>
                        <TableHead className="text-xs font-medium w-[80px] text-center">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {formLineItems.map((li, idx) => (
                        <TableRow key={li.id} className="animate-fade-in group" style={{ animationDelay: `${idx * 30}ms` }}>
                          <TableCell>
                            <Select value={li.account} onValueChange={(v) => updateLineItem(li.id, 'account', v)}>
                              <SelectTrigger className="h-9 text-sm">
                                <SelectValue placeholder="Select account" />
                              </SelectTrigger>
                              <SelectContent>
                                {accounts.map(a => (
                                  <SelectItem key={a} value={a}>{a}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Input
                              className="h-9 text-sm"
                              placeholder="Details"
                              value={li.particular}
                              onChange={(e) => updateLineItem(li.id, 'particular', e.target.value)}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              className="h-9 text-sm text-right border-rose-200 focus:border-rose-400 dark:border-rose-800/30 dark:focus:border-rose-600"
                              placeholder="0"
                              value={li.debit || ''}
                              onChange={(e) => updateLineItem(li.id, 'debit', Number(e.target.value))}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              className="h-9 text-sm text-right border-emerald-200 focus:border-emerald-400 dark:border-emerald-800/30 dark:focus:border-emerald-600"
                              placeholder="0"
                              value={li.credit || ''}
                              onChange={(e) => updateLineItem(li.id, 'credit', Number(e.target.value))}
                            />
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center justify-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7"
                                onClick={() => cloneRow(li.id)}
                                title="Clone row"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                                onClick={() => removeLineItem(li.id)}
                                disabled={formLineItems.length <= 1}
                                title="Remove row"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                      {/* Totals Row */}
                      <TableRow className="bg-muted/30 font-semibold">
                        <TableCell colSpan={2} className="text-sm">Total</TableCell>
                        <TableCell className="text-sm text-right text-rose-600">{fmt(totalDebit)}</TableCell>
                        <TableCell className="text-sm text-right text-emerald-600">{fmt(totalCredit)}</TableCell>
                        <TableCell />
                      </TableRow>
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              {/* Step 2 navigation */}
              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setFormStep(1)} className="gap-2">
                  <ArrowLeft className="w-4 h-4" /> Back
                </Button>
                <Button onClick={() => setFormStep(3)} className="gap-2">
                  Next: Review <ArrowUpRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Review & Submit */}
          {formStep === 3 && (
            <div className="space-y-6 animate-fade-in">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                    Review Voucher
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Voucher Type</p>
                      <Badge className={typeColors[formType]} variant="outline">{typeLabels[formType]}</Badge>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Date</p>
                      <p className="text-sm font-medium">{formDate || 'Not set'}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Payee / Party</p>
                      <p className="text-sm font-medium">{formPayee || 'Not set'}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Project</p>
                      <p className="text-sm font-medium">{formProject || 'Not set'}</p>
                    </div>
                  </div>
                  {formDescription && (
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Description</p>
                      <p className="text-sm">{formDescription}</p>
                    </div>
                  )}
                  <Separator />
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground font-medium">Line Items ({formLineItems.length})</p>
                    <div className="rounded-lg border overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/50 hover:bg-muted/50">
                            <TableHead className="text-xs">Account</TableHead>
                            <TableHead className="text-xs">Particular</TableHead>
                            <TableHead className="text-xs text-right">Debit</TableHead>
                            <TableHead className="text-xs text-right">Credit</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {formLineItems.map((li) => (
                            <TableRow key={li.id}>
                              <TableCell className="text-sm font-medium">{li.account || '(empty)'}</TableCell>
                              <TableCell className="text-sm text-muted-foreground">{li.particular || '-'}</TableCell>
                              <TableCell className="text-sm text-right font-medium text-rose-600">
                                {li.debit > 0 ? fmt(li.debit) : '-'}
                              </TableCell>
                              <TableCell className="text-sm text-right font-medium text-emerald-600">
                                {li.credit > 0 ? fmt(li.credit) : '-'}
                              </TableCell>
                            </TableRow>
                          ))}
                          <TableRow className="bg-muted/30 font-semibold">
                            <TableCell colSpan={2} className="text-sm">Total</TableCell>
                            <TableCell className="text-sm text-right text-rose-600">{fmt(totalDebit)}</TableCell>
                            <TableCell className="text-sm text-right text-emerald-600">{fmt(totalCredit)}</TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Step 3 navigation + Action buttons */}
              <div className="flex flex-col gap-3">
                <div className="flex justify-between">
                  <Button variant="outline" onClick={() => setFormStep(2)} className="gap-2">
                    <ArrowLeft className="w-4 h-4" /> Back
                  </Button>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    onClick={handleSubmit(onFormSubmit)}
                    disabled={!isBalanced}
                    className="flex-1 h-12 text-base font-semibold bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg shadow-primary/25 transition-all duration-200 gap-2"
                  >
                    <CheckCircle2 className="w-5 h-5" />Submit Voucher
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleSaveDraft}
                    className="flex-1 h-12 text-base font-medium gap-2 border-dashed"
                  >
                    <Save className="w-5 h-5" />Save as Draft
                  </Button>
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="ghost"
                    onClick={() => setViewMode('list')}
                    className="flex-1 gap-2 text-muted-foreground hover:text-foreground"
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={resetForm}
                    className="flex-1 gap-2 text-muted-foreground hover:text-rose-600"
                  >
                    <RotateCcw className="w-4 h-4" />Reset Form
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Preview & Balance */}
        <div className="space-y-6">
          {/* Balance Indicator */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                Balance Status
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center py-4">
              <div className="relative w-28 h-28">
                {/* Background circle */}
                <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="6" className="text-muted/30" />
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 42}`}
                    strokeDashoffset={`${2 * Math.PI * 42 * (1 - balancePercent / 100)}`}
                    className={`transition-all duration-700 ${isBalanced ? 'text-emerald-500' : 'text-rose-500'}`}
                    stroke="currentColor"
                  />
                </svg>
                {/* Center icon */}
                <div className="absolute inset-0 flex items-center justify-center">
                  {isBalanced ? (
                    <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                  ) : (
                    <XCircle className="w-10 h-10 text-rose-500" />
                  )}
                </div>
              </div>
              <div className="text-center mt-3">
                <p className={`text-sm font-bold ${isBalanced ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {isBalanced ? 'Balanced' : 'Unbalanced'}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {isBalanced ? 'Debits equal credits' : `Difference: ${fmt(balanceDiff)}`}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Live Voucher Preview */}
          <Card className="overflow-hidden">
            <CardHeader className="pb-3 bg-muted/30">
              <CardTitle className="text-base flex items-center gap-2">
                <Eye className="w-4 h-4 text-primary" />
                Live Preview
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="p-4 space-y-3 text-xs" style={{ fontFamily: 'Georgia, serif' }}>
                {/* Printed voucher header */}
                <div className="text-center border-b-2 border-foreground pb-2">
                  <h2 className="text-base font-bold tracking-wide">BuildTrack Pro</h2>
                  <p className="text-muted-foreground text-[10px]">Construction & Real Estate Management</p>
                </div>

                {/* Voucher type and number */}
                <div className="flex items-center justify-between pt-1">
                  <span className={`font-bold text-sm px-2 py-0.5 rounded ${typeColors[formType]}`}>
                    {typeLabels[formType]}
                  </span>
                  <span className="text-muted-foreground">Vch #NEW-{String(Date.now()).slice(-4)}</span>
                </div>

                {/* Date and payee row */}
                <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 py-1.5 border-b border-dashed border-muted-foreground/20">
                  <div>
                    <span className="text-muted-foreground">Date:</span>
                    <span className="ml-1 font-medium">{formDate || '---'}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Party:</span>
                    <span className="ml-1 font-medium">{formPayee || '---'}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Project:</span>
                    <span className="ml-1 font-medium">{formProject || '---'}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Status:</span>
                    <span className="ml-1 font-medium">Draft</span>
                  </div>
                </div>

                {/* Mini line items table */}
                {formLineItems.some(li => li.account) && (
                  <div className="pt-1">
                    <table className="w-full text-[10px]">
                      <thead>
                        <tr className="border-b border-muted-foreground/20">
                          <th className="text-left py-1 font-medium">Account</th>
                          <th className="text-right py-1 font-medium text-rose-600">Dr</th>
                          <th className="text-right py-1 font-medium text-emerald-600">Cr</th>
                        </tr>
                      </thead>
                      <tbody>
                        {formLineItems.filter(li => li.account).map((li) => (
                          <tr key={li.id} className="border-b border-muted-foreground/5">
                            <td className="py-0.5">{li.account}</td>
                            <td className="text-right py-0.5">{li.debit > 0 ? fmt(li.debit) : ''}</td>
                            <td className="text-right py-0.5">{li.credit > 0 ? fmt(li.credit) : ''}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t border-muted-foreground/20 font-bold">
                          <td className="py-1">Total</td>
                          <td className="text-right py-1 text-rose-600">{fmt(totalDebit)}</td>
                          <td className="text-right py-1 text-emerald-600">{fmt(totalCredit)}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}

                {/* Narration */}
                {formDescription && (
                  <div className="pt-1 border-t border-dashed border-muted-foreground/20">
                    <span className="text-muted-foreground">Narration:</span>
                    <span className="ml-1 italic">{formDescription}</span>
                  </div>
                )}

                {/* Signature area */}
                <div className="grid grid-cols-2 gap-4 pt-3 border-t border-muted-foreground/20">
                  <div className="text-center">
                    <div className="border-b border-muted-foreground/30 mb-1 h-6" />
                    <span className="text-muted-foreground text-[10px]">Prepared By</span>
                  </div>
                  <div className="text-center">
                    <div className="border-b border-muted-foreground/30 mb-1 h-6" />
                    <span className="text-muted-foreground text-[10px]">Approved By</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions (visible on all steps) */}
          {formStep !== 3 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-muted-foreground">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start gap-2 text-sm" onClick={handleSaveDraft}>
                  <Save className="w-4 h-4" />Save as Draft
                </Button>
                <Button variant="ghost" className="w-full justify-start gap-2 text-sm text-muted-foreground hover:text-rose-600" onClick={resetForm}>
                  <RotateCcw className="w-4 h-4" />Reset Form
                </Button>
                <Button variant="ghost" className="w-full justify-start gap-2 text-sm text-muted-foreground" onClick={() => setViewMode('list')}>
                  Cancel
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
