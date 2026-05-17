'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageLoader } from '@/components/ui/page-loader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { InputUnderline } from '@/components/ui/input-underline';
import { Textarea } from '@/components/ui/textarea';
import { Calculator, Plus, Search, IndianRupee, ArrowUpRight as Edit, Eye, Trash2, ChevronRight, Receipt, FileText, Wallet, TrendingUp, Calendar } from 'lucide-react';
import { mockExpenses, mockInvoices, mockEmployees, mockVendors } from '@/lib/mock-data';
import Link from 'next/link';

const getPaidByLink = (name: string) => {
  const emp = mockEmployees.find(e => `${e.firstName} ${e.lastName}` === name);
  if (emp) return `/employees/${emp.id}`;
  const vendor = mockVendors.find(v => v.name === name || v.contactPerson === name);
  if (vendor) return `/vendors/${vendor.id}`;
  return null;
};

const expenseStatusColors: Record<string, string> = {
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  pending: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400',
};

const invoiceStatusColors: Record<string, string> = {
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  partial: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  overdue: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400',
  draft: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-950/30 dark:text-slate-400',
};

type SubSection = 'expenses' | 'invoices';

export default function AccountsPage() {
  const [initialLoading, setInitialLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [subSection, setSubSection] = useState<SubSection>('expenses');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'detail' | 'add' | 'edit'>('list');

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const filteredExpenses = mockExpenses.filter((exp) => {
    const matchSearch = exp.title.toLowerCase().includes(search.toLowerCase()) ||
      exp.category.toLowerCase().includes(search.toLowerCase()) ||
      exp.paidBy.toLowerCase().includes(search.toLowerCase());
    const matchCategory = categoryFilter === 'all' || exp.category === categoryFilter;
    const matchStatus = statusFilter === 'all' || exp.status === statusFilter;
    return matchSearch && matchCategory && matchStatus;
  });

  const filteredInvoices = mockInvoices.filter((inv) => {
    const matchSearch = inv.id.toLowerCase().includes(search.toLowerCase()) ||
      inv.client.toLowerCase().includes(search.toLowerCase()) ||
      inv.project.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || inv.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const selectedExpense = subSection === 'expenses' ? mockExpenses.find(e => e.id === selectedItem) : null;
  const selectedInvoice = subSection === 'invoices' ? mockInvoices.find(i => i.id === selectedItem) : null;

  const totalExpenses = mockExpenses.reduce((s, e) => s + e.amount, 0);
  const totalInvoices = mockInvoices.reduce((s, i) => s + i.amount, 0);
  const totalPaid = mockInvoices.reduce((s, i) => s + i.paidAmount, 0);
  const totalPending = totalInvoices - totalPaid;

  // Expense Detail View
  if (viewMode === 'detail' && selectedExpense && subSection === 'expenses') {
    return (
      <div className="space-y-6 animate-fade-in max-w-full">
        {initialLoading && <PageLoader />}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => setViewMode('list')}>Back to List</Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{selectedExpense.title}</h1>
              <p className="text-muted-foreground">Expense Detail</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setViewMode('edit')}><Edit className="w-4 h-4 mr-2" />Edit</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Wallet className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-xl font-bold">{selectedExpense.category}</h2>
              <p className="text-2xl font-bold text-rose-600 mt-2">{'\u20B9'}{selectedExpense.amount.toLocaleString()}</p>
              <Badge className={expenseStatusColors[selectedExpense.status]} variant="outline">{selectedExpense.status}</Badge>
              <div className="mt-4 pt-4 border-t space-y-3 text-sm text-left">
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Date</span><span className="font-medium">{selectedExpense.date}</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Paid By</span><span className="font-medium">{getPaidByLink(selectedExpense.paidBy) ? <Link href={getPaidByLink(selectedExpense.paidBy)!} className="hover:text-primary hover:underline">{selectedExpense.paidBy}</Link> : selectedExpense.paidBy}</span></div>
                {selectedExpense.project && (
                  <div className="flex items-center justify-between"><span className="text-muted-foreground">Project</span><span className="font-medium">{selectedExpense.project}</span></div>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base">Expense Summary</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><p className="text-muted-foreground">Title</p><p className="font-medium">{selectedExpense.title}</p></div>
                  <div><p className="text-muted-foreground">Category</p><p className="font-medium">{selectedExpense.category}</p></div>
                  <div><p className="text-muted-foreground">Amount</p><p className="font-medium text-rose-600">{'\u20B9'}{selectedExpense.amount.toLocaleString()}</p></div>
                  <div><p className="text-muted-foreground">Status</p><Badge className={expenseStatusColors[selectedExpense.status]} variant="outline">{selectedExpense.status}</Badge></div>
                  <div><p className="text-muted-foreground">Date</p><p className="font-medium">{selectedExpense.date}</p></div>
                  <div><p className="text-muted-foreground">Paid By</p><p className="font-medium">{getPaidByLink(selectedExpense.paidBy) ? <Link href={getPaidByLink(selectedExpense.paidBy)!} className="hover:text-primary hover:underline">{selectedExpense.paidBy}</Link> : selectedExpense.paidBy}</p></div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Invoice Detail View
  if (viewMode === 'detail' && selectedInvoice && subSection === 'invoices') {
    const balance = selectedInvoice.amount - selectedInvoice.paidAmount;
    return (
      <div className="space-y-6 animate-fade-in max-w-full">
        {initialLoading && <PageLoader />}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => setViewMode('list')}>Back to List</Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{selectedInvoice.id}</h1>
              <p className="text-muted-foreground">Invoice Detail</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setViewMode('edit')}><Edit className="w-4 h-4 mr-2" />Edit</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Receipt className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-xl font-bold">{selectedInvoice.id}</h2>
              <Badge className={invoiceStatusColors[selectedInvoice.status]} variant="outline">{selectedInvoice.status}</Badge>
              <div className="mt-4 pt-4 border-t space-y-3 text-sm text-left">
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Client</span><span className="font-medium">{selectedInvoice.client}</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Project</span><span className="font-medium">{selectedInvoice.project}</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Invoice Date</span><span className="font-medium">{selectedInvoice.date}</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Due Date</span><span className="font-medium">{selectedInvoice.dueDate}</span></div>
              </div>
            </CardContent>
          </Card>

          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base">Payment Summary</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">Invoice Amount</span><span className="font-medium">{'\u20B9'}{selectedInvoice.amount.toLocaleString()}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">Paid Amount</span><span className="font-medium text-emerald-600">{'\u20B9'}{selectedInvoice.paidAmount.toLocaleString()}</span></div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold"><span>Balance Due</span><span className={balance > 0 ? 'text-rose-600' : 'text-emerald-600'}>{'\u20B9'}{balance.toLocaleString()}</span></div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Add/Edit Expense View
  if ((viewMode === 'add' || viewMode === 'edit') && subSection === 'expenses') {
    return (
      <div className="space-y-6 animate-fade-in max-w-full">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => setViewMode('list')}>Back to List</Button>
          <h1 className="text-2xl font-bold tracking-tight">{viewMode === 'add' ? 'Add Expense' : 'Edit Expense'}</h1>
        </div>

        <Card>
          <CardContent className="p-6 space-y-8">
            <div>
              <h3 className="text-base font-semibold mb-4">Expense Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Title</Label><InputUnderline placeholder="Expense title" defaultValue={viewMode === 'edit' && selectedExpense ? selectedExpense.title : ''} /></div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select defaultValue={viewMode === 'edit' && selectedExpense ? selectedExpense.category : undefined}>
                    <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Rent">Rent</SelectItem>
                      <SelectItem value="Utilities">Utilities</SelectItem>
                      <SelectItem value="Office Supplies">Office Supplies</SelectItem>
                      <SelectItem value="Transport">Transport</SelectItem>
                      <SelectItem value="Safety">Safety</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Amount</Label><InputUnderline type="number" placeholder="0" defaultValue={viewMode === 'edit' && selectedExpense ? selectedExpense.amount : ''} /></div>
                <div className="space-y-2"><Label>Date</Label><InputUnderline type="date" defaultValue={viewMode === 'edit' && selectedExpense ? selectedExpense.date : ''} /></div>
                <div className="space-y-2"><Label>Paid By</Label><InputUnderline placeholder="Name" defaultValue={viewMode === 'edit' && selectedExpense ? selectedExpense.paidBy : ''} /></div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setViewMode('list')}>Cancel</Button>
              <Button onClick={() => setViewMode('list')}>{viewMode === 'add' ? 'Add Expense' : 'Save Changes'}</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Add/Edit Invoice View
  if ((viewMode === 'add' || viewMode === 'edit') && subSection === 'invoices') {
    return (
      <div className="space-y-6 animate-fade-in max-w-full">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => setViewMode('list')}>Back to List</Button>
          <h1 className="text-2xl font-bold tracking-tight">{viewMode === 'add' ? 'Create Invoice' : 'Edit Invoice'}</h1>
        </div>

        <Card>
          <CardContent className="p-6 space-y-8">
            <div>
              <h3 className="text-base font-semibold mb-4">Invoice Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Client</Label><InputUnderline placeholder="Client name" defaultValue={viewMode === 'edit' && selectedInvoice ? selectedInvoice.client : ''} /></div>
                <div className="space-y-2"><Label>Project</Label><InputUnderline placeholder="Project name" defaultValue={viewMode === 'edit' && selectedInvoice ? selectedInvoice.project : ''} /></div>
                <div className="space-y-2"><Label>Amount</Label><InputUnderline type="number" placeholder="0" defaultValue={viewMode === 'edit' && selectedInvoice ? selectedInvoice.amount : ''} /></div>
                <div className="space-y-2"><Label>Invoice Date</Label><InputUnderline type="date" defaultValue={viewMode === 'edit' && selectedInvoice ? selectedInvoice.date : ''} /></div>
                <div className="space-y-2"><Label>Due Date</Label><InputUnderline type="date" defaultValue={viewMode === 'edit' && selectedInvoice ? selectedInvoice.dueDate : ''} /></div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setViewMode('list')}>Cancel</Button>
              <Button onClick={() => setViewMode('list')}>{viewMode === 'add' ? 'Create Invoice' : 'Save Changes'}</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // List View
  return (
    <div className="space-y-6 max-w-full">
      {initialLoading && <PageLoader />}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Accounts</h1>
          <p className="text-muted-foreground">Manage expenses, invoices, and financial records</p>
        </div>
        <Button onClick={() => { setViewMode('add'); }}>
          <Plus className="w-4 h-4 mr-2" />
          {subSection === 'expenses' ? 'Add Expense' : 'Create Invoice'}
        </Button>
      </div>

      {/* Sub-section tabs */}
      <div className="flex gap-2 border-b pb-2">
        <Button variant={subSection === 'expenses' ? 'default' : 'ghost'} size="sm" onClick={() => { setSubSection('expenses'); setViewMode('list'); setSearch(''); setStatusFilter('all'); setCategoryFilter('all'); }}>
          <Wallet className="w-4 h-4 mr-2" />Expenses
        </Button>
        <Button variant={subSection === 'invoices' ? 'default' : 'ghost'} size="sm" onClick={() => { setSubSection('invoices'); setViewMode('list'); setSearch(''); setStatusFilter('all'); }}>
          <Receipt className="w-4 h-4 mr-2" />Invoices
        </Button>
      </div>

      {/* Expenses Section */}
      {subSection === 'expenses' && (
        <>
          {/* Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card><CardContent className="p-4"><div className="text-2xl font-bold text-rose-600">{'\u20B9'}{totalExpenses.toLocaleString()}</div><p className="text-xs text-muted-foreground">Total Expenses</p></CardContent></Card>
            <Card><CardContent className="p-4"><div className="text-2xl font-bold text-emerald-600">{mockExpenses.filter(e => e.status === 'approved').length}</div><p className="text-xs text-muted-foreground">Approved</p></CardContent></Card>
            <Card><CardContent className="p-4"><div className="text-2xl font-bold text-amber-600">{mockExpenses.filter(e => e.status === 'pending').length}</div><p className="text-xs text-muted-foreground">Pending</p></CardContent></Card>
            <Card><CardContent className="p-4"><div className="text-2xl font-bold">{mockExpenses.length}</div><p className="text-xs text-muted-foreground">Total Records</p></CardContent></Card>
          </div>

          {/* Search & Filters */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search expenses..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[150px]"><SelectValue placeholder="Category" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {Array.from(new Set(mockExpenses.map(e => e.category))).map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[130px]"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Expense Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredExpenses.map((exp) => (
              <Card key={exp.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => { setSelectedItem(exp.id); setViewMode('detail'); }}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-rose-50 dark:bg-rose-950/30 flex items-center justify-center">
                        <Wallet className="w-5 h-5 text-rose-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm">{exp.title}</h3>
                        <p className="text-xs text-muted-foreground">{exp.category}</p>
                      </div>
                    </div>
                    <Badge className={expenseStatusColors[exp.status]} variant="outline">{exp.status}</Badge>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <IndianRupee className="w-3.5 h-3.5" />
                      <span className="text-lg font-bold text-rose-600">{'\u20B9'}{exp.amount.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{exp.date}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Paid by: {getPaidByLink(exp.paidBy) ? <Link href={getPaidByLink(exp.paidBy)!} className="hover:text-primary hover:underline">{exp.paidBy}</Link> : exp.paidBy}</p>
                    {exp.project && <p className="text-xs text-muted-foreground">Project: {exp.project}</p>}
                  </div>

                  <div className="mt-3 pt-3 border-t flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{exp.category}</span>
                    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setSelectedItem(exp.id); setViewMode('detail'); }}><Eye className="w-3.5 h-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setSelectedItem(exp.id); setViewMode('edit'); }}><Edit className="w-3.5 h-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-rose-600"><Trash2 className="w-3.5 h-3.5" /></Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Invoices Section */}
      {subSection === 'invoices' && (
        <>
          {/* Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card><CardContent className="p-4"><div className="text-2xl font-bold">{'\u20B9'}{totalInvoices.toLocaleString()}</div><p className="text-xs text-muted-foreground">Total Invoiced</p></CardContent></Card>
            <Card><CardContent className="p-4"><div className="text-2xl font-bold text-emerald-600">{'\u20B9'}{totalPaid.toLocaleString()}</div><p className="text-xs text-muted-foreground">Total Received</p></CardContent></Card>
            <Card><CardContent className="p-4"><div className="text-2xl font-bold text-rose-600">{'\u20B9'}{totalPending.toLocaleString()}</div><p className="text-xs text-muted-foreground">Balance Due</p></CardContent></Card>
            <Card><CardContent className="p-4"><div className="text-2xl font-bold text-rose-600">{mockInvoices.filter(i => i.status === 'overdue').length}</div><p className="text-xs text-muted-foreground">Overdue</p></CardContent></Card>
          </div>

          {/* Search & Filters */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search invoices..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[130px]"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="partial">Partial</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Invoice Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredInvoices.map((inv) => {
              const balance = inv.amount - inv.paidAmount;
              const paidPercentage = Math.round((inv.paidAmount / inv.amount) * 100);
              return (
                <Card key={inv.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => { setSelectedItem(inv.id); setViewMode('detail'); }}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Receipt className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-sm font-mono">{inv.id}</h3>
                          <p className="text-xs text-muted-foreground">{inv.client}</p>
                        </div>
                      </div>
                      <Badge className={invoiceStatusColors[inv.status]} variant="outline">{inv.status}</Badge>
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <FileText className="w-3.5 h-3.5" />
                        <span>{inv.project}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Amount</span>
                        <span className="font-semibold">{'\u20B9'}{inv.amount.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Paid</span>
                        <span className="font-medium text-emerald-600">{'\u20B9'}{inv.paidAmount.toLocaleString()}</span>
                      </div>
                      {balance > 0 && (
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Balance</span>
                          <span className="font-medium text-rose-600">{'\u20B9'}{balance.toLocaleString()}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 pt-3 border-t">
                      <div className="w-full bg-muted rounded-full h-2">
                        <div className={`h-2 rounded-full ${paidPercentage === 100 ? 'bg-emerald-500' : paidPercentage >= 50 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${paidPercentage}%` }} />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{paidPercentage}% paid</p>
                    </div>

                    <div className="mt-3 pt-3 border-t flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Due: {inv.dueDate}</span>
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setSelectedItem(inv.id); setViewMode('detail'); }}><Eye className="w-3.5 h-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setSelectedItem(inv.id); setViewMode('edit'); }}><Edit className="w-3.5 h-3.5" /></Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
