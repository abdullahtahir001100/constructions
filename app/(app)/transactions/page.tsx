'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  ClipboardList,
  Search,
  IndianRupee,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  Plus,
  ArrowLeft,
  Calendar,
  Filter,
  Eye,
  Printer,
  LayoutGrid,
  List,
} from 'lucide-react';
import { mockTransactions } from '@/lib/mock-data';
import { PageLoader } from '@/components/ui/page-loader';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const transactionSchema = z.object({
  date: z.string().min(1, 'Date is required'),
  account: z.string().min(1, 'Account is required'),
  project: z.string().optional(),
  particular: z.string().min(1, 'Particular is required'),
  reference: z.string().optional(),
  debit: z.coerce.number().min(0, 'Debit must be >= 0'),
  credit: z.coerce.number().min(0, 'Credit must be >= 0'),
  narration: z.string().optional(),
}).refine((data) => data.debit > 0 || data.credit > 0, {
  message: 'At least one of debit or credit must be greater than 0',
  path: ['debit'],
});

type TransactionFormData = z.infer<typeof transactionSchema>;

type ViewMode = 'list' | 'detail' | 'add';

export default function TransactionsPage() {
  const [initialLoading, setInitialLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);
  const [accountFilter, setAccountFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedTx, setSelectedTx] = useState<typeof mockTransactions[0] | null>(null);
  const [loading, setLoading] = useState(false);
  const [displayMode, setDisplayMode] = useState<'card' | 'table'>('card');

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<TransactionFormData>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      account: '',
      project: '',
      particular: '',
      reference: '',
      debit: 0,
      credit: 0,
      narration: '',
    },
  });

  const transactions = mockTransactions;

  const filtered = transactions.filter((t) => {
    const matchSearch = t.particular.toLowerCase().includes(search.toLowerCase()) || t.account.toLowerCase().includes(search.toLowerCase());
    const matchAccount = accountFilter === 'all' || t.account === accountFilter;
    const matchProject = projectFilter === 'all' || t.project === projectFilter;
    const matchDateFrom = !dateFrom || t.date >= dateFrom;
    const matchDateTo = !dateTo || t.date <= dateTo;
    return matchSearch && matchAccount && matchProject && matchDateFrom && matchDateTo;
  });

  const totalDebit = filtered.reduce((s, t) => s + t.debit, 0);
  const totalCredit = filtered.reduce((s, t) => s + t.credit, 0);

  const uniqueAccounts = Array.from(new Set(transactions.map((t) => t.account)));
  const uniqueProjects = Array.from(new Set(transactions.map((t) => t.project).filter(Boolean)));

  const handleView = (tx: typeof mockTransactions[0]) => {
    setLoading(true);
    setTimeout(() => { setLoading(false); setSelectedTx(tx); setViewMode('detail'); }, 400);
  };

  const handleBack = () => {
    setLoading(true);
    setTimeout(() => { setLoading(false); setViewMode('list'); setSelectedTx(null); }, 300);
  };

  const handleAdd = () => {
    setLoading(true);
    setTimeout(() => { setLoading(false); setViewMode('add'); }, 300);
  };

  // ==================== RENDER: ADD ====================
  if (viewMode === 'add') {
    const onSubmit = (data: TransactionFormData) => {
      handleBack();
    };

    return (
      <div className="space-y-6">
        {initialLoading && <PageLoader />}
        {loading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={handleBack}><ArrowLeft className="w-5 h-5" /></Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">New Transaction</h1>
            <p className="text-muted-foreground">Record a new financial transaction</p>
          </div>
        </div>

        <Card>
          <CardHeader><CardTitle>Transaction Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Date</label>
                <Input type="date" {...register('date')} />
                {errors.date && <p className="text-xs text-destructive">{errors.date.message}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Account</label>
                <Select onValueChange={(v) => setValue('account', v)}>
                  <SelectTrigger><SelectValue placeholder="Select account" /></SelectTrigger>
                  <SelectContent>{uniqueAccounts.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}</SelectContent>
                </Select>
                {errors.account && <p className="text-xs text-destructive">{errors.account.message}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Project</label>
                <Select onValueChange={(v) => setValue('project', v)}>
                  <SelectTrigger><SelectValue placeholder="Select project" /></SelectTrigger>
                  <SelectContent>{uniqueProjects.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Particular</label>
                <Input placeholder="Enter particulars" {...register('particular')} />
                {errors.particular && <p className="text-xs text-destructive">{errors.particular.message}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Reference</label>
                <Input placeholder="Reference number (optional)" {...register('reference')} />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Debit Amount</label>
                <Input type="number" placeholder="0.00" {...register('debit')} />
                {errors.debit && <p className="text-xs text-destructive">{errors.debit.message}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Credit Amount</label>
                <Input type="number" placeholder="0.00" {...register('credit')} />
                {errors.credit && <p className="text-xs text-destructive">{errors.credit.message}</p>}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Narration</label>
              <Input placeholder="Enter narration or description" {...register('narration')} />
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center gap-3 justify-end">
          <Button variant="outline" onClick={handleBack}>Cancel</Button>
          <Button onClick={handleSubmit(onSubmit)}>Save Transaction</Button>
        </div>
      </div>
    );
  }

  // ==================== RENDER: DETAIL ====================
  if (viewMode === 'detail' && selectedTx) {
    const relatedTx = transactions.filter((t) => t.particular === selectedTx.particular && t.id !== selectedTx.id);
    return (
      <div className="space-y-6">
        {initialLoading && <PageLoader />}
        {loading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={handleBack}><ArrowLeft className="w-5 h-5" /></Button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold tracking-tight">Transaction Detail</h1>
            <p className="text-muted-foreground">{selectedTx.particular}</p>
          </div>
          <Button variant="outline"><Printer className="w-4 h-4 mr-2" />Print</Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">Date</p>
              <p className="text-lg font-semibold">{selectedTx.date}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">Account</p>
              <p className="text-lg font-semibold">{selectedTx.account}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">Project</p>
              <p className="text-lg font-semibold">{selectedTx.project || 'General'}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader><CardTitle>Transaction Amounts</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-rose-50 dark:bg-rose-950/30">
                <p className="text-xs text-muted-foreground">Debit</p>
                <p className="text-2xl font-bold text-rose-600">{'\u20B9'}{selectedTx.debit.toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
                <p className="text-xs text-muted-foreground">Credit</p>
                <p className="text-2xl font-bold text-emerald-600">{'\u20B9'}{selectedTx.credit.toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950/30">
                <p className="text-xs text-muted-foreground">Balance</p>
                <p className="text-2xl font-bold text-blue-600">{'\u20B9'}{selectedTx.balance.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {relatedTx.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Related Entries</CardTitle></CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left text-xs font-medium text-muted-foreground p-3">Date</th>
                      <th className="text-left text-xs font-medium text-muted-foreground p-3">Account</th>
                      <th className="text-right text-xs font-medium text-muted-foreground p-3">Debit</th>
                      <th className="text-right text-xs font-medium text-muted-foreground p-3">Credit</th>
                      <th className="text-right text-xs font-medium text-muted-foreground p-3">Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {relatedTx.map((t) => (
                      <tr key={t.id} className="border-b hover:bg-muted/30 transition-colors">
                        <td className="p-3 text-sm">{t.date}</td>
                        <td className="p-3 text-sm font-medium">{t.account}</td>
                        <td className="p-3 text-sm text-right font-medium text-rose-600">{t.debit ? '\u20B9' + t.debit.toLocaleString() : '-'}</td>
                        <td className="p-3 text-sm text-right font-medium text-emerald-600">{t.credit ? '\u20B9' + t.credit.toLocaleString() : '-'}</td>
                        <td className="p-3 text-sm text-right font-medium">{'\u20B9'}{t.balance.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // ==================== RENDER: LIST ====================
  return (
    <div className="space-y-6 max-w-full">
      {initialLoading && <PageLoader />}
      {loading && <PageLoader />}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Transactions</h1>
          <p className="text-muted-foreground">View and manage all financial transactions</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline"><Download className="w-4 h-4 mr-2" />Export</Button>
          <Button onClick={handleAdd}><Plus className="w-4 h-4 mr-2" />New Transaction</Button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Debit</p>
                <p className="text-xl font-bold text-rose-600">{'\u20B9'}{totalDebit.toLocaleString()}</p>
              </div>
              <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/30">
                <ArrowUpRight className="w-5 h-5 text-rose-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Credit</p>
                <p className="text-xl font-bold text-emerald-600">{'\u20B9'}{totalCredit.toLocaleString()}</p>
              </div>
              <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
                <ArrowDownRight className="w-5 h-5 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Net Balance</p>
                <p className="text-xl font-bold">{'\u20B9'}{(totalDebit - totalCredit).toLocaleString()}</p>
              </div>
              <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/30">
                <IndianRupee className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search transactions..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={accountFilter} onValueChange={setAccountFilter}>
          <SelectTrigger className="w-[180px]"><SelectValue placeholder="Account" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Accounts</SelectItem>
            {uniqueAccounts.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={projectFilter} onValueChange={setProjectFilter}>
          <SelectTrigger className="w-[180px]"><SelectValue placeholder="Project" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Projects</SelectItem>
            {uniqueProjects.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2">
          <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-[140px]" />
          <span className="text-muted-foreground text-sm">to</span>
          <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-[140px]" />
        </div>
        <div className="flex items-center border rounded-lg">
          <Button variant={displayMode === 'card' ? 'secondary' : 'ghost'} size="icon" className="rounded-r-none" onClick={() => setDisplayMode('card')}>
            <LayoutGrid className="w-4 h-4" />
          </Button>
          <Button variant={displayMode === 'table' ? 'secondary' : 'ghost'} size="icon" className="rounded-l-none" onClick={() => setDisplayMode('table')}>
            <List className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Transaction Cards / Table */}
      {displayMode === 'card' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((t) => (
            <Card key={t.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => handleView(t)}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{t.date}</span>
                  </div>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); handleView(t); }}>
                    <Eye className="w-3.5 h-3.5" />
                  </Button>
                </div>
                <div className="font-semibold text-base">{t.account}</div>
                <div className="text-sm text-muted-foreground line-clamp-2">{t.particular}</div>
                {t.project && <Badge variant="outline">{t.project}</Badge>}
                <div className="flex items-end justify-between border-t pt-3">
                  <div className="space-y-1 text-sm">
                    <div className="flex items-center gap-1">
                      <span className="text-muted-foreground text-xs">Dr</span>
                      <span className={`font-medium ${t.debit ? 'text-rose-600' : 'text-muted-foreground'}`}>
                        {t.debit ? '\u20B9' + t.debit.toLocaleString() : '-'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-muted-foreground text-xs">Cr</span>
                      <span className={`font-medium ${t.credit ? 'text-emerald-600' : 'text-muted-foreground'}`}>
                        {t.credit ? '\u20B9' + t.credit.toLocaleString() : '-'}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Balance</p>
                    <p className="text-sm font-semibold">{'\u20B9'}{t.balance.toLocaleString()}</p>
                  </div>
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
                  <TableHead className="text-xs font-medium">Date</TableHead>
                  <TableHead className="text-xs font-medium">Account</TableHead>
                  <TableHead className="text-xs font-medium">Particular</TableHead>
                  <TableHead className="text-xs font-medium">Project</TableHead>
                  <TableHead className="text-xs font-medium text-right">Debit</TableHead>
                  <TableHead className="text-xs font-medium text-right">Credit</TableHead>
                  <TableHead className="text-xs font-medium text-right">Balance</TableHead>
                  <TableHead className="text-xs font-medium w-16">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((t) => (
                  <TableRow key={t.id} className="cursor-pointer hover:bg-muted/30" onClick={() => handleView(t)}>
                    <TableCell className="text-sm">{t.date}</TableCell>
                    <TableCell className="font-medium text-sm">{t.account}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{t.particular}</TableCell>
                    <TableCell className="text-sm">{t.project || '-'}</TableCell>
                    <TableCell className="text-sm text-right font-medium text-rose-600">{t.debit ? '\u20B9' + t.debit.toLocaleString() : '-'}</TableCell>
                    <TableCell className="text-sm text-right font-medium text-emerald-600">{t.credit ? '\u20B9' + t.credit.toLocaleString() : '-'}</TableCell>
                    <TableCell className="text-sm text-right font-medium">{'\u20B9'}{t.balance.toLocaleString()}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); handleView(t); }}>
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Totals summary row */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between text-sm font-semibold">
            <span>Total</span>
            <div className="flex items-center gap-6">
              <span className="text-rose-600">{'\u20B9'}{totalDebit.toLocaleString()}</span>
              <span className="text-emerald-600">{'\u20B9'}{totalCredit.toLocaleString()}</span>
              <span>{'\u20B9'}{(totalDebit - totalCredit).toLocaleString()}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
