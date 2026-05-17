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
import { Wallet, Plus, Search, Download, Printer, IndianRupee, ArrowUpRight as Edit, Eye, ChevronRight, CircleCheck as CheckCircle2, Building2 } from 'lucide-react';
import { mockEmployees, mockDepartments } from '@/lib/mock-data';

export default function PayrollPage() {
  const [initialLoading, setInitialLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'detail' | 'add' | 'edit'>('list');

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const activeEmployees = mockEmployees.filter(e => e.status === 'active');

  const filtered = activeEmployees.filter((e) => {
    const matchSearch = `${e.firstName} ${e.lastName} ${e.id}`.toLowerCase().includes(search.toLowerCase());
    const matchDept = deptFilter === 'all' || e.department === deptFilter;
    return matchSearch && matchDept;
  });

  const selected = mockEmployees.find(e => e.id === selectedEmployee);

  const totalGross = activeEmployees.reduce((s, e) => s + e.salary.basic + e.salary.hra + e.salary.da + e.salary.allowances, 0);
  const totalDeductions = activeEmployees.reduce((s, e) => s + e.salary.deductions, 0);
  const totalNet = activeEmployees.reduce((s, e) => s + e.salary.basic + e.salary.hra + e.salary.da + e.salary.allowances - e.salary.deductions, 0);

  // Detail View (Payroll breakdown for employee)
  if (viewMode === 'detail' && selected) {
    const gross = selected.salary.basic + selected.salary.hra + selected.salary.da + selected.salary.allowances;
    const net = gross - selected.salary.deductions;
    return (
      <div className="space-y-6 animate-fade-in max-w-full">
        {initialLoading && <PageLoader />}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => setViewMode('list')}>Back to List</Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Payroll - {selected.firstName} {selected.lastName}</h1>
              <p className="text-muted-foreground">{selected.id} - May 2025</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline"><Download className="w-4 h-4 mr-2" />Payslip</Button>
            <Button variant="outline" onClick={() => setViewMode('edit')}><Edit className="w-4 h-4 mr-2" />Edit</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1">
            <CardContent className="p-6 text-center">
              <Avatar className="h-16 w-16 mx-auto mb-4">
                <AvatarFallback className="text-xl bg-primary/10 text-primary font-bold">{selected.firstName[0]}{selected.lastName[0]}</AvatarFallback>
              </Avatar>
              <h2 className="text-lg font-bold">{selected.firstName} {selected.lastName}</h2>
              <p className="text-sm text-muted-foreground">{selected.designation}</p>
              <p className="text-sm text-muted-foreground">{selected.department}</p>
              <div className="mt-4 pt-4 border-t">
                <div className="text-3xl font-bold text-emerald-600">{'\u20B9'}{net.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground mt-1">Net Salary / Month</p>
              </div>
            </CardContent>
          </Card>

          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base">Earnings</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">Basic Pay</span><span className="font-medium">{'\u20B9'}{selected.salary.basic.toLocaleString()}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">HRA</span><span className="font-medium">{'\u20B9'}{selected.salary.hra.toLocaleString()}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">DA</span><span className="font-medium">{'\u20B9'}{selected.salary.da.toLocaleString()}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">Allowances</span><span className="font-medium">{'\u20B9'}{selected.salary.allowances.toLocaleString()}</span></div>
                  <Separator />
                  <div className="flex justify-between text-sm font-semibold"><span>Gross Salary</span><span className="text-emerald-600">{'\u20B9'}{gross.toLocaleString()}</span></div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base">Deductions</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm text-rose-600"><span>Deductions</span><span className="font-medium">- {'\u20B9'}{selected.salary.deductions.toLocaleString()}</span></div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold"><span>Net Salary</span><span className="text-emerald-600">{'\u20B9'}{net.toLocaleString()}</span></div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base">Bank Details</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><p className="text-muted-foreground">Bank Name</p><p className="font-medium">{selected.bankName}</p></div>
                  <div><p className="text-muted-foreground">Account Number</p><p className="font-medium">{selected.bankAccount}</p></div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Edit View (for editing salary structure)
  if (viewMode === 'edit' && selected) {
    return (
      <div className="space-y-6 animate-fade-in max-w-full">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => setViewMode('list')}>Back to List</Button>
          <h1 className="text-2xl font-bold tracking-tight">Edit Payroll - {selected.firstName} {selected.lastName}</h1>
        </div>

        <Card>
          <CardContent className="p-6 space-y-8">
            <div>
              <h3 className="text-base font-semibold mb-4">Salary Structure</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Basic Pay</Label><InputUnderline type="number" placeholder="0" defaultValue={selected.salary.basic} /></div>
                <div className="space-y-2"><Label>HRA</Label><InputUnderline type="number" placeholder="0" defaultValue={selected.salary.hra} /></div>
                <div className="space-y-2"><Label>DA</Label><InputUnderline type="number" placeholder="0" defaultValue={selected.salary.da} /></div>
                <div className="space-y-2"><Label>Allowances</Label><InputUnderline type="number" placeholder="0" defaultValue={selected.salary.allowances} /></div>
                <div className="space-y-2"><Label>Deductions</Label><InputUnderline type="number" placeholder="0" defaultValue={selected.salary.deductions} /></div>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="text-base font-semibold mb-4">Bank Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Bank Name</Label><InputUnderline placeholder="Bank name" defaultValue={selected.bankName} /></div>
                <div className="space-y-2"><Label>Account Number</Label><InputUnderline placeholder="Account number" defaultValue={selected.bankAccount} /></div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setViewMode('list')}>Cancel</Button>
              <Button onClick={() => setViewMode('list')}>Save Changes</Button>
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
          <h1 className="text-2xl font-bold tracking-tight">Payroll & Finance</h1>
          <p className="text-muted-foreground">Process payroll and manage salary structures</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline"><Download className="w-4 h-4 mr-2" />Excel</Button>
          <Button variant="outline"><Printer className="w-4 h-4 mr-2" />Print</Button>
          <Button><CheckCircle2 className="w-4 h-4 mr-2" />Process Payroll</Button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-emerald-600">{'\u20B9'}{totalGross.toLocaleString()}</div><p className="text-xs text-muted-foreground">Total Gross</p></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-rose-600">{'\u20B9'}{totalDeductions.toLocaleString()}</div><p className="text-xs text-muted-foreground">Total Deductions</p></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-emerald-600">{'\u20B9'}{totalNet.toLocaleString()}</div><p className="text-xs text-muted-foreground">Total Net</p></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold">{activeEmployees.length}</div><p className="text-xs text-muted-foreground">Active Employees</p></CardContent></Card>
      </div>

      {/* Search & Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search employees..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={deptFilter} onValueChange={setDeptFilter}>
          <SelectTrigger className="w-[150px]"><SelectValue placeholder="Department" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Depts</SelectItem>
            {mockDepartments.map((d) => <SelectItem key={d.id} value={d.name}>{d.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Card View */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((emp) => {
          const gross = emp.salary.basic + emp.salary.hra + emp.salary.da + emp.salary.allowances;
          const net = gross - emp.salary.deductions;
          return (
            <Card key={emp.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => { setSelectedEmployee(emp.id); setViewMode('detail'); }}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="text-sm bg-primary/10 text-primary font-bold">{emp.firstName[0]}{emp.lastName[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold text-sm">{emp.firstName} {emp.lastName}</h3>
                      <p className="text-xs text-muted-foreground font-mono">{emp.id}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">Pending</Badge>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>{emp.department} - {emp.designation}</span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Gross</span>
                    <span className="font-medium">{'\u20B9'}{gross.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Deductions</span>
                    <span className="font-medium text-rose-600">- {'\u20B9'}{emp.salary.deductions.toLocaleString()}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-sm font-bold">
                    <span>Net Salary</span>
                    <span className="text-emerald-600">{'\u20B9'}{net.toLocaleString()}</span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t flex items-center justify-between">
                  <div className="text-xs text-muted-foreground">
                    {emp.bankName} ****{emp.bankAccount.slice(-4)}
                  </div>
                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setSelectedEmployee(emp.id); setViewMode('detail'); }}><Eye className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setSelectedEmployee(emp.id); setViewMode('edit'); }}><Edit className="w-3.5 h-3.5" /></Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Payroll Totals */}
      <Card className="mt-4">
        <CardContent className="p-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div><p className="text-muted-foreground">Total Basic</p><p className="font-bold text-lg">{'\u20B9'}{activeEmployees.reduce((s, e) => s + e.salary.basic, 0).toLocaleString()}</p></div>
            <div><p className="text-muted-foreground">Total HRA</p><p className="font-bold text-lg">{'\u20B9'}{activeEmployees.reduce((s, e) => s + e.salary.hra, 0).toLocaleString()}</p></div>
            <div><p className="text-muted-foreground">Total DA</p><p className="font-bold text-lg">{'\u20B9'}{activeEmployees.reduce((s, e) => s + e.salary.da, 0).toLocaleString()}</p></div>
            <div><p className="text-muted-foreground">Total Allowances</p><p className="font-bold text-lg">{'\u20B9'}{activeEmployees.reduce((s, e) => s + e.salary.allowances, 0).toLocaleString()}</p></div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
