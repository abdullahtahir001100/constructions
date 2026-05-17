'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PageLoader } from '@/components/ui/page-loader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { InputUnderline } from '@/components/ui/input-underline';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Link from 'next/link';
import { Users, Plus, Search, Mail, Phone, Calendar, Building2, UserPlus, Eye, Trash2, Download, IndianRupee, Briefcase, ArrowUpRight as Edit, LayoutGrid, List } from 'lucide-react';
import { mockEmployees, mockDepartments, mockDesignations } from '@/lib/mock-data';

const employeeSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name required'),
  email: z.string().email('Invalid email'),
  phone: z.string().min(10, 'Phone must be at least 10 digits'),
  department: z.string().min(1, 'Department required'),
  designation: z.string().min(1, 'Designation required'),
  doj: z.string().min(1, 'Date of joining required'),
  bankName: z.string().optional(),
  bankAccount: z.string().optional(),
  address: z.string().optional(),
  emergencyContact: z.string().optional(),
  status: z.enum(['active', 'inactive']),
});

type EmployeeFormData = z.infer<typeof employeeSchema>;

const statusColors: Record<string, string> = {
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  inactive: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-950/30 dark:text-slate-400',
  'on-leave': 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  terminated: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400',
};

export default function EmployeesPage() {
  const [initialLoading, setInitialLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'detail' | 'add' | 'edit'>('list');
  const [displayMode, setDisplayMode] = useState<'card' | 'table'>('card');

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<EmployeeFormData>({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      department: '',
      designation: '',
      doj: '',
      bankName: '',
      bankAccount: '',
      address: '',
      emergencyContact: '',
      status: 'active',
    },
  });

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const filtered = mockEmployees.filter((e) => {
    const matchSearch = `${e.firstName} ${e.lastName} ${e.id}`.toLowerCase().includes(search.toLowerCase());
    const matchDept = deptFilter === 'all' || e.department === deptFilter;
    const matchStatus = statusFilter === 'all' || e.status === statusFilter;
    return matchSearch && matchDept && matchStatus;
  });

  const selected = mockEmployees.find(e => e.id === selectedEmployee);

  useEffect(() => {
    if ((viewMode === 'add' || viewMode === 'edit') && viewMode === 'edit' && selected) {
      reset({
        firstName: selected.firstName,
        lastName: selected.lastName,
        email: selected.email,
        phone: selected.phone,
        department: selected.department,
        designation: selected.designation,
        doj: selected.doj,
        bankName: selected.bankName || '',
        bankAccount: selected.bankAccount || '',
        address: selected.address || '',
        emergencyContact: selected.emergencyContact || '',
        status: selected.status === 'active' || selected.status === 'inactive' ? selected.status : 'active',
      });
    }
  }, [viewMode, selected, reset]);

  // Employee Detail View
  if (viewMode === 'detail' && selected) {
    const netSalary = selected.salary.basic + selected.salary.hra + selected.salary.da + selected.salary.allowances - selected.salary.deductions;
    return (
      <div className="space-y-6 animate-fade-in max-w-full">
        {initialLoading && <PageLoader />}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => setViewMode('list')}>Back to List</Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{selected.firstName} {selected.lastName}</h1>
              <p className="text-muted-foreground">{selected.id} - {selected.designation}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setViewMode('edit')}><Edit className="w-4 h-4 mr-2" />Edit</Button>
            <Button variant="outline"><Download className="w-4 h-4 mr-2" />Export PDF</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1">
            <CardContent className="p-6 text-center">
              <Avatar className="h-24 w-24 mx-auto mb-4">
                <AvatarFallback className="text-2xl bg-primary/10 text-primary font-bold">
                  {selected.firstName[0]}{selected.lastName[0]}
                </AvatarFallback>
              </Avatar>
              <h2 className="text-xl font-bold">{selected.firstName} {selected.lastName}</h2>
              <p className="text-muted-foreground">{selected.designation}</p>
              <Badge className={statusColors[selected.status]} variant="outline">{selected.status}</Badge>
              <div className="mt-4 pt-4 border-t space-y-3 text-sm text-left">
                <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-muted-foreground" /><Link href={`/employees/${selected.id}`} className="hover:underline hover:text-primary">{selected.email}</Link></div>
                <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-muted-foreground" />{selected.phone}</div>
                <div className="flex items-center gap-2"><Building2 className="w-4 h-4 text-muted-foreground" />{selected.department}</div>
                <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-muted-foreground" />Joined: {selected.doj}</div>
              </div>
            </CardContent>
          </Card>

          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base">Personal Information</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><p className="text-muted-foreground">Employee ID</p><p className="font-medium">{selected.id}</p></div>
                  <div><p className="text-muted-foreground">Full Name</p><p className="font-medium">{selected.firstName} {selected.lastName}</p></div>
                  <div><p className="text-muted-foreground">Email</p><p className="font-medium"><Link href={`/employees/${selected.id}`} className="hover:underline hover:text-primary">{selected.email}</Link></p></div>
                  <div><p className="text-muted-foreground">Phone</p><p className="font-medium">{selected.phone}</p></div>
                  <div><p className="text-muted-foreground">Address</p><p className="font-medium">{selected.address}</p></div>
                  <div><p className="text-muted-foreground">Emergency Contact</p><p className="font-medium">{selected.emergencyContact}</p></div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base">Employment Details</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><p className="text-muted-foreground">Department</p><p className="font-medium">{selected.department}</p></div>
                  <div><p className="text-muted-foreground">Designation</p><p className="font-medium">{selected.designation}</p></div>
                  <div><p className="text-muted-foreground">Date of Joining</p><p className="font-medium">{selected.doj}</p></div>
                  <div><p className="text-muted-foreground">Status</p><p className="font-medium capitalize">{selected.status}</p></div>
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

            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base">Salary Structure</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">Basic Pay</span><span className="font-medium">{'\u20B9'}{selected.salary.basic.toLocaleString()}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">HRA</span><span className="font-medium">{'\u20B9'}{selected.salary.hra.toLocaleString()}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">DA</span><span className="font-medium">{'\u20B9'}{selected.salary.da.toLocaleString()}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Allowances</span><span className="font-medium">{'\u20B9'}{selected.salary.allowances.toLocaleString()}</span></div>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">Gross Salary</span><span className="font-medium">{'\u20B9'}{(selected.salary.basic + selected.salary.hra + selected.salary.da + selected.salary.allowances).toLocaleString()}</span></div>
                  <div className="flex justify-between text-sm text-rose-600"><span>Deductions</span><span className="font-medium">- {'\u20B9'}{selected.salary.deductions.toLocaleString()}</span></div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold"><span>Net Salary</span><span className="text-emerald-600">{'\u20B9'}{netSalary.toLocaleString()}</span></div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Add/Edit Employee View
  if (viewMode === 'add' || viewMode === 'edit') {
    const onSubmit = (data: EmployeeFormData) => {
      setViewMode('list');
    };

    return (
      <div className="space-y-6 animate-fade-in max-w-full">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => setViewMode('list')}>Back to List</Button>
          <h1 className="text-2xl font-bold tracking-tight">{viewMode === 'add' ? 'Add New Employee' : 'Edit Employee'}</h1>
        </div>

        <Card>
          <CardContent className="p-6 space-y-8">
            <div>
              <h3 className="text-base font-semibold mb-4">Personal Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>First Name</Label>
                  <InputUnderline placeholder="First name" {...register('firstName')} />
                  {errors.firstName && <p className="text-xs text-destructive">{errors.firstName.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Last Name</Label>
                  <InputUnderline placeholder="Last name" {...register('lastName')} />
                  {errors.lastName && <p className="text-xs text-destructive">{errors.lastName.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <InputUnderline type="email" placeholder="email@company.com" {...register('email')} />
                  {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <InputUnderline placeholder="+91 XXXXX XXXXX" {...register('phone')} />
                  {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Address</Label>
                  <Textarea placeholder="Full address" {...register('address')} />
                </div>
                <div className="space-y-2">
                  <Label>Emergency Contact</Label>
                  <InputUnderline placeholder="+91 XXXXX XXXXX" {...register('emergencyContact')} />
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="text-base font-semibold mb-4">Employment Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Employee ID</Label>
                  <InputUnderline placeholder="EMP-XXX" defaultValue={viewMode === 'edit' && selected ? selected.id : ''} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Date of Joining</Label>
                  <InputUnderline type="date" {...register('doj')} />
                  {errors.doj && <p className="text-xs text-destructive">{errors.doj.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Department</Label>
                  <Select onValueChange={(v) => setValue('department', v)} defaultValue={viewMode === 'edit' && selected ? selected.department : undefined}>
                    <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                    <SelectContent>{mockDepartments.map((d) => <SelectItem key={d.id} value={d.name}>{d.name}</SelectItem>)}</SelectContent>
                  </Select>
                  {errors.department && <p className="text-xs text-destructive">{errors.department.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Designation</Label>
                  <Select onValueChange={(v) => setValue('designation', v)} defaultValue={viewMode === 'edit' && selected ? selected.designation : undefined}>
                    <SelectTrigger><SelectValue placeholder="Select designation" /></SelectTrigger>
                    <SelectContent>{mockDesignations.map((d) => <SelectItem key={d.id} value={d.title}>{d.title}</SelectItem>)}</SelectContent>
                  </Select>
                  {errors.designation && <p className="text-xs text-destructive">{errors.designation.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select onValueChange={(v) => setValue('status', v as 'active' | 'inactive')} defaultValue={viewMode === 'edit' && selected ? (selected.status === 'active' || selected.status === 'inactive' ? selected.status : 'active') : 'active'}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.status && <p className="text-xs text-destructive">{errors.status.message}</p>}
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="text-base font-semibold mb-4">Bank Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Bank Name</Label>
                  <InputUnderline placeholder="Bank name" {...register('bankName')} />
                </div>
                <div className="space-y-2">
                  <Label>Account Number</Label>
                  <InputUnderline placeholder="Account number" {...register('bankAccount')} />
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="text-base font-semibold mb-4">Salary Structure</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Basic Pay</Label><InputUnderline type="number" placeholder="0" defaultValue={viewMode === 'edit' && selected ? selected.salary.basic : ''} /></div>
                <div className="space-y-2"><Label>HRA</Label><InputUnderline type="number" placeholder="0" defaultValue={viewMode === 'edit' && selected ? selected.salary.hra : ''} /></div>
                <div className="space-y-2"><Label>DA</Label><InputUnderline type="number" placeholder="0" defaultValue={viewMode === 'edit' && selected ? selected.salary.da : ''} /></div>
                <div className="space-y-2"><Label>Allowances</Label><InputUnderline type="number" placeholder="0" defaultValue={viewMode === 'edit' && selected ? selected.salary.allowances : ''} /></div>
                <div className="space-y-2"><Label>Deductions</Label><InputUnderline type="number" placeholder="0" defaultValue={viewMode === 'edit' && selected ? selected.salary.deductions : ''} /></div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setViewMode('list')}>Cancel</Button>
              <Button onClick={handleSubmit(onSubmit)}>{viewMode === 'add' ? 'Add Employee' : 'Save Changes'}</Button>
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
          <h1 className="text-2xl font-bold tracking-tight">ACR / Employees</h1>
          <p className="text-muted-foreground">Manage employee records and information</p>
        </div>
        <Button onClick={() => setViewMode('add')}><UserPlus className="w-4 h-4 mr-2" />Add Employee</Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="p-4"><div className="text-2xl font-bold">{mockEmployees.length}</div><p className="text-xs text-muted-foreground">Total Employees</p></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-emerald-600">{mockEmployees.filter(e => e.status === 'active').length}</div><p className="text-xs text-muted-foreground">Active</p></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-amber-600">{mockEmployees.filter(e => e.status === 'on-leave').length}</div><p className="text-xs text-muted-foreground">On Leave</p></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-slate-600">{mockEmployees.filter(e => e.status === 'inactive').length}</div><p className="text-xs text-muted-foreground">Inactive</p></CardContent></Card>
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
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[130px]"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="on-leave">On Leave</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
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

      {/* Card View / Table View */}
      {displayMode === 'card' ? (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((emp) => {
          const netSalary = emp.salary.basic + emp.salary.hra + emp.salary.da + emp.salary.allowances - emp.salary.deductions;
          return (
            <Card key={emp.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => { setSelectedEmployee(emp.id); setViewMode('detail'); }}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="text-sm bg-primary/10 text-primary font-bold">
                        {emp.firstName[0]}{emp.lastName[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <Link href={`/employees/${emp.id}`} className="font-semibold text-sm hover:underline hover:text-primary" onClick={(e) => e.stopPropagation()}>{emp.firstName} {emp.lastName}</Link>
                      <p className="text-xs text-muted-foreground font-mono">{emp.id}</p>
                    </div>
                  </div>
                  <Badge className={statusColors[emp.status]} variant="outline">{emp.status.replace('-', ' ')}</Badge>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>{emp.department}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>{emp.designation}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="w-3.5 h-3.5" />
                    <Link href={`/employees/${emp.id}`} className="truncate hover:underline hover:text-primary" onClick={(e) => e.stopPropagation()}>{emp.email}</Link>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{emp.phone}</span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t flex items-center justify-between">
                  <span className="text-sm font-semibold text-emerald-600">{'\u20B9'}{netSalary.toLocaleString()}/mo</span>
                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setSelectedEmployee(emp.id); setViewMode('detail'); }}><Eye className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setSelectedEmployee(emp.id); setViewMode('edit'); }}><Edit className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-rose-600"><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs font-medium">Name</TableHead>
                  <TableHead className="text-xs font-medium">ID</TableHead>
                  <TableHead className="text-xs font-medium">Department</TableHead>
                  <TableHead className="text-xs font-medium">Designation</TableHead>
                  <TableHead className="text-xs font-medium">Status</TableHead>
                  <TableHead className="text-xs font-medium text-right">Net Salary</TableHead>
                  <TableHead className="text-xs font-medium w-24">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((emp) => {
                  const netSalary = emp.salary.basic + emp.salary.hra + emp.salary.da + emp.salary.allowances - emp.salary.deductions;
                  return (
                    <TableRow key={emp.id} className="cursor-pointer hover:bg-muted/30" onClick={() => { setSelectedEmployee(emp.id); setViewMode('detail'); }}>
                      <TableCell className="font-medium text-sm">{emp.firstName} {emp.lastName}</TableCell>
                      <TableCell className="text-sm font-mono">{emp.id}</TableCell>
                      <TableCell className="text-sm">{emp.department}</TableCell>
                      <TableCell className="text-sm">{emp.designation}</TableCell>
                      <TableCell><Badge className={statusColors[emp.status]} variant="outline">{emp.status.replace('-', ' ')}</Badge></TableCell>
                      <TableCell className="text-sm text-right font-semibold text-emerald-600">{'\u20B9'}{netSalary.toLocaleString()}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setSelectedEmployee(emp.id); setViewMode('detail'); }}><Eye className="w-3.5 h-3.5" /></Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setSelectedEmployee(emp.id); setViewMode('edit'); }}><Edit className="w-3.5 h-3.5" /></Button>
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
