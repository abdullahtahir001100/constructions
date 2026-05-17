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
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { InputUnderline } from '@/components/ui/input-underline';
import { Award, Plus, Search, IndianRupee, ArrowUpRight as Edit, Eye, Trash2, TrendingUp, TrendingDown, ChevronRight, Users } from 'lucide-react';
import { mockEmployees } from '@/lib/mock-data';

const mockAllowances = [
  { id: '1', empId: 'EMP-001', empName: 'Rajesh Kumar', type: 'Transport', amount: 3000, month: 'May 2025', category: 'allowance' },
  { id: '2', empId: 'EMP-002', empName: 'Priya Sharma', type: 'Medical', amount: 2500, month: 'May 2025', category: 'allowance' },
  { id: '3', empId: 'EMP-003', empName: 'Amit Patel', type: 'Travel', amount: 5000, month: 'May 2025', category: 'allowance' },
];

const mockDeductions = [
  { id: '4', empId: 'EMP-005', empName: 'Vikram Singh', type: 'Late Arrival', amount: 500, month: 'May 2025', category: 'deduction' },
  { id: '5', empId: 'EMP-008', empName: 'Meena Gupta', type: 'Absenteeism', amount: 2000, month: 'Apr 2025', category: 'deduction' },
];

const mockBonuses = [
  { id: '6', empId: 'EMP-003', empName: 'Amit Patel', type: 'Performance', amount: 25000, date: '2025-04-01', status: 'paid', category: 'bonus' },
  { id: '7', empId: 'EMP-002', empName: 'Priya Sharma', type: 'Festival', amount: 10000, date: '2025-03-15', status: 'paid', category: 'bonus' },
  { id: '8', empId: 'EMP-001', empName: 'Rajesh Kumar', type: 'Site Completion', amount: 15000, date: '2025-05-20', status: 'pending', category: 'bonus' },
];

const allItems = [...mockAllowances, ...mockDeductions, ...mockBonuses];

const statusColors: Record<string, string> = {
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  pending: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
};

export default function BonusFinePage() {
  const [initialLoading, setInitialLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'detail' | 'add' | 'edit'>('list');

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const filtered = allItems.filter((item) => {
    const matchSearch = item.empName.toLowerCase().includes(search.toLowerCase()) ||
      item.type.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === 'all' || item.category === typeFilter;
    return matchSearch && matchType;
  });

  const selected = allItems.find(i => i.id === selectedItem);

  const totalAllowances = mockAllowances.reduce((s, a) => s + a.amount, 0);
  const totalDeductions = mockDeductions.reduce((s, d) => s + d.amount, 0);
  const totalBonuses = mockBonuses.reduce((s, b) => s + b.amount, 0);

  // Detail View
  if (viewMode === 'detail' && selected) {
    const isDeduction = selected.category === 'deduction';
    const isBonus = selected.category === 'bonus';
    const emp = mockEmployees.find(e => e.id === selected.empId);
    return (
      <div className="space-y-6 animate-fade-in max-w-full">
        {initialLoading && <PageLoader />}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => setViewMode('list')}>Back to List</Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{selected.type}</h1>
              <p className="text-muted-foreground capitalize">{selected.category} Detail</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setViewMode('edit')}><Edit className="w-4 h-4 mr-2" />Edit</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1">
            <CardContent className="p-6 text-center">
              <div className={`w-16 h-16 rounded-xl ${isDeduction ? 'bg-rose-50 dark:bg-rose-950/30' : isBonus ? 'bg-emerald-50 dark:bg-emerald-950/30' : 'bg-primary/10'} flex items-center justify-center mx-auto mb-4`}>
                {isDeduction ? <TrendingDown className="w-8 h-8 text-rose-600" /> : isBonus ? <Award className="w-8 h-8 text-emerald-600" /> : <TrendingUp className="w-8 h-8 text-primary" />}
              </div>
              <h2 className="text-xl font-bold">{selected.type}</h2>
              <p className={`text-2xl font-bold mt-2 ${isDeduction ? 'text-rose-600' : 'text-emerald-600'}`}>
                {isDeduction ? '-' : '+'}{'\u20B9'}{selected.amount.toLocaleString()}
              </p>
              <div className="mt-4 pt-4 border-t space-y-3 text-sm text-left">
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Category</span><span className="font-medium capitalize">{selected.category}</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Employee</span><span className="font-medium">{selected.empName}</span></div>
                {isBonus && 'status' in selected && (
                  <div className="flex items-center justify-between"><span className="text-muted-foreground">Status</span><Badge className={statusColors[selected.status]} variant="outline">{selected.status}</Badge></div>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base">Employee Information</CardTitle></CardHeader>
              <CardContent>
                {emp ? (
                  <div className="flex items-center gap-4 p-4 rounded-lg border">
                    <Avatar className="h-12 w-12"><AvatarFallback className="bg-primary/10 text-primary">{emp.firstName[0]}{emp.lastName[0]}</AvatarFallback></Avatar>
                    <div>
                      <p className="font-semibold">{emp.firstName} {emp.lastName}</p>
                      <p className="text-sm text-muted-foreground">{emp.id} - {emp.designation}</p>
                      <p className="text-sm text-muted-foreground">{emp.department}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground">Employee not found</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Add/Edit View
  if (viewMode === 'add' || viewMode === 'edit') {
    return (
      <div className="space-y-6 animate-fade-in max-w-full">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => setViewMode('list')}>Back to List</Button>
          <h1 className="text-2xl font-bold tracking-tight">{viewMode === 'add' ? 'Add Bonus / Fine' : 'Edit Bonus / Fine'}</h1>
        </div>

        <Card>
          <CardContent className="p-6 space-y-8">
            <div>
              <h3 className="text-base font-semibold mb-4">Record Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select defaultValue={viewMode === 'edit' && selected ? selected.category : undefined}>
                    <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="allowance">Allowance</SelectItem>
                      <SelectItem value="deduction">Deduction</SelectItem>
                      <SelectItem value="bonus">Bonus</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Employee</Label>
                  <Select defaultValue={viewMode === 'edit' && selected ? selected.empId : undefined}>
                    <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                    <SelectContent>{mockEmployees.map((e) => <SelectItem key={e.id} value={e.id}>{e.firstName} {e.lastName} ({e.id})</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Type</Label><InputUnderline placeholder="e.g. Transport, Performance, Late Arrival" defaultValue={viewMode === 'edit' && selected ? selected.type : ''} /></div>
                <div className="space-y-2"><Label>Amount</Label><InputUnderline type="number" placeholder="0" defaultValue={viewMode === 'edit' && selected ? selected.amount : ''} /></div>
                <div className="space-y-2"><Label>Date / Month</Label><InputUnderline placeholder="e.g. May 2025 or 2025-05-20" defaultValue={viewMode === 'edit' && selected ? ('month' in selected ? selected.month : 'date' in selected ? selected.date : '') : ''} /></div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setViewMode('list')}>Cancel</Button>
              <Button onClick={() => setViewMode('list')}>{viewMode === 'add' ? 'Add Record' : 'Save Changes'}</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // List View (Card View)
  return (
    <div className="space-y-6 max-w-full">
      {initialLoading && <PageLoader />}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Bonus & Fine</h1>
          <p className="text-muted-foreground">Manage allowances, deductions, and bonuses</p>
        </div>
        <Button onClick={() => setViewMode('add')}><Plus className="w-4 h-4 mr-2" />Add Record</Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-emerald-600">{'\u20B9'}{totalAllowances.toLocaleString()}</div><p className="text-xs text-muted-foreground">Total Allowances</p></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-rose-600">{'\u20B9'}{totalDeductions.toLocaleString()}</div><p className="text-xs text-muted-foreground">Total Deductions</p></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-emerald-600">{'\u20B9'}{totalBonuses.toLocaleString()}</div><p className="text-xs text-muted-foreground">Total Bonuses</p></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold">{mockBonuses.filter(b => b.status === 'pending').length}</div><p className="text-xs text-muted-foreground">Pending Bonuses</p></CardContent></Card>
      </div>

      {/* Search & Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search by employee or type..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[150px]"><SelectValue placeholder="Category" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="allowance">Allowances</SelectItem>
            <SelectItem value="deduction">Deductions</SelectItem>
            <SelectItem value="bonus">Bonuses</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Card View */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((item) => {
          const isDeduction = item.category === 'deduction';
          const isBonus = item.category === 'bonus';
          const emp = mockEmployees.find(e => e.id === item.empId);
          return (
            <Card key={item.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => { setSelectedItem(item.id); setViewMode('detail'); }}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg ${isDeduction ? 'bg-rose-50 dark:bg-rose-950/30' : 'bg-emerald-50 dark:bg-emerald-950/30'} flex items-center justify-center`}>
                      {isDeduction ? <TrendingDown className="w-5 h-5 text-rose-600" /> : isBonus ? <Award className="w-5 h-5 text-emerald-600" /> : <TrendingUp className="w-5 h-5 text-emerald-600" />}
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm">{item.type}</h3>
                      <p className="text-xs text-muted-foreground capitalize">{item.category}</p>
                    </div>
                  </div>
                  <span className={`text-lg font-bold ${isDeduction ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {isDeduction ? '-' : '+'}{'\u20B9'}{item.amount.toLocaleString()}
                  </span>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    {emp ? (
                      <>
                        <Avatar className="h-5 w-5"><AvatarFallback className="text-[8px]">{emp.firstName[0]}{emp.lastName[0]}</AvatarFallback></Avatar>
                        <span>{item.empName}</span>
                      </>
                    ) : (
                      <>
                        <Users className="w-3.5 h-3.5" />
                        <span>{item.empName}</span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <IndianRupee className="w-3.5 h-3.5" />
                    <span>{'month' in item ? item.month : 'date' in item ? item.date : ''}</span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t flex items-center justify-between">
                  {isBonus && 'status' in item ? (
                    <Badge className={statusColors[item.status]} variant="outline">{item.status}</Badge>
                  ) : (
                    <Badge variant="outline" className="text-xs">{isDeduction ? 'Deduction' : 'Allowance'}</Badge>
                  )}
                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setSelectedItem(item.id); setViewMode('detail'); }}><Eye className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setSelectedItem(item.id); setViewMode('edit'); }}><Edit className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-rose-600"><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
