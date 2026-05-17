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
import { Building2, Plus, Search, Users, Eye, Trash2, ArrowUpRight as Edit, ChevronRight, Briefcase } from 'lucide-react';
import { mockDepartments, mockDesignations, mockEmployees } from '@/lib/mock-data';

export default function DepartmentsPage() {
  const [initialLoading, setInitialLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'detail' | 'add' | 'edit'>('list');

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const filtered = mockDepartments.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.head.toLowerCase().includes(search.toLowerCase())
  );

  const selected = mockDepartments.find(d => d.id === selectedDept);

  // Detail View
  if (viewMode === 'detail' && selected) {
    const deptEmployees = mockEmployees.filter(e => e.department === selected.name);
    const deptDesignations = mockDesignations.filter(d => d.department === selected.name);
    return (
      <div className="space-y-6 animate-fade-in max-w-full">
        {initialLoading && <PageLoader />}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => setViewMode('list')}>Back to List</Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{selected.name}</h1>
              <p className="text-muted-foreground">Department Details</p>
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
                <Building2 className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-xl font-bold">{selected.name}</h2>
              <p className="text-muted-foreground text-sm mt-1">{selected.description}</p>
              <div className="mt-4 pt-4 border-t space-y-3 text-sm text-left">
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Department Head</span><span className="font-medium">{selected.head}</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Employees</span><span className="font-medium">{deptEmployees.length}</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Designations</span><span className="font-medium">{deptDesignations.length}</span></div>
              </div>
            </CardContent>
          </Card>

          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base">Employees in {selected.name}</CardTitle></CardHeader>
              <CardContent>
                {deptEmployees.length > 0 ? (
                  <div className="space-y-3">
                    {deptEmployees.map((emp) => (
                      <div key={emp.id} className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50">
                        <Avatar className="h-8 w-8"><AvatarFallback className="text-xs bg-primary/10 text-primary">{emp.firstName[0]}{emp.lastName[0]}</AvatarFallback></Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{emp.firstName} {emp.lastName}</p>
                          <p className="text-xs text-muted-foreground">{emp.designation}</p>
                        </div>
                        <Badge variant="outline" className="text-xs">{emp.status}</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">No employees assigned</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base">Designations</CardTitle></CardHeader>
              <CardContent>
                {deptDesignations.length > 0 ? (
                  <div className="space-y-3">
                    {deptDesignations.map((d) => (
                      <div key={d.id} className="flex items-center justify-between p-3 rounded-lg border">
                        <div className="flex items-center gap-3">
                          <Briefcase className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium text-sm">{d.title}</span>
                        </div>
                        <Badge variant="outline" className="text-xs">Level {d.level}</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <p className="text-sm">No designations defined</p>
                  </div>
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
          <h1 className="text-2xl font-bold tracking-tight">{viewMode === 'add' ? 'Add New Department' : 'Edit Department'}</h1>
        </div>

        <Card>
          <CardContent className="p-6 space-y-8">
            <div>
              <h3 className="text-base font-semibold mb-4">Department Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Department Name</Label><InputUnderline placeholder="Department name" defaultValue={viewMode === 'edit' && selected ? selected.name : ''} /></div>
                <div className="space-y-2">
                  <Label>Department Head</Label>
                  <Select defaultValue={viewMode === 'edit' && selected ? selected.head : undefined}>
                    <SelectTrigger><SelectValue placeholder="Select head" /></SelectTrigger>
                    <SelectContent>{mockEmployees.map((e) => <SelectItem key={e.id} value={`${e.firstName} ${e.lastName}`}>{e.firstName} {e.lastName}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 md:col-span-2"><Label>Description</Label><InputUnderline placeholder="Department description" defaultValue={viewMode === 'edit' && selected ? selected.description : ''} /></div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setViewMode('list')}>Cancel</Button>
              <Button onClick={() => setViewMode('list')}>{viewMode === 'add' ? 'Add Department' : 'Save Changes'}</Button>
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
          <h1 className="text-2xl font-bold tracking-tight">Departments</h1>
          <p className="text-muted-foreground">Manage departments and designations</p>
        </div>
        <Button onClick={() => setViewMode('add')}><Plus className="w-4 h-4 mr-2" />Add Department</Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="p-4"><div className="text-2xl font-bold">{mockDepartments.length}</div><p className="text-xs text-muted-foreground">Total Departments</p></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-emerald-600">{mockDepartments.filter(d => d.employeeCount > 0).length}</div><p className="text-xs text-muted-foreground">Active</p></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-amber-600">{mockDepartments.filter(d => d.employeeCount === 0).length}</div><p className="text-xs text-muted-foreground">Vacant</p></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold">{mockDesignations.length}</div><p className="text-xs text-muted-foreground">Designations</p></CardContent></Card>
      </div>

      {/* Search & Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search departments..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
      </div>

      {/* Department Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((dept) => {
          const count = mockEmployees.filter((e) => e.department === dept.name).length;
          return (
            <Card key={dept.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => { setSelectedDept(dept.id); setViewMode('detail'); }}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Building2 className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{dept.name}</h3>
                      <p className="text-xs text-muted-foreground">{count} employees</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setSelectedDept(dept.id); setViewMode('edit'); }}><Edit className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-rose-600"><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground mb-3">{dept.description}</p>
                <p className="text-xs text-muted-foreground">Head: {dept.head}</p>

                {count > 0 && (
                  <div className="mt-3 pt-3 border-t space-y-1">
                    {mockEmployees.filter((e) => e.department === dept.name).slice(0, 3).map((e) => (
                      <div key={e.id} className="flex items-center gap-2 text-sm">
                        <Avatar className="h-6 w-6"><AvatarFallback className="text-[10px]">{e.firstName[0]}{e.lastName[0]}</AvatarFallback></Avatar>
                        <span>{e.firstName} {e.lastName}</span>
                        <span className="text-xs text-muted-foreground ml-auto">{e.designation}</span>
                      </div>
                    ))}
                    {count > 3 && (
                      <p className="text-xs text-primary font-medium mt-1">+ {count - 3} more</p>
                    )}
                  </div>
                )}

                <div className="mt-3 pt-3 border-t flex items-center justify-between">
                  <Badge variant="outline" className="text-xs">{count > 0 ? 'Active' : 'Vacant'}</Badge>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Designations Section */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-4">Designations</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {mockDesignations.map((d) => (
            <Card key={d.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                    <Briefcase className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm">{d.title}</h3>
                    <p className="text-xs text-muted-foreground">{d.department}</p>
                  </div>
                  <Badge variant="outline" className="text-xs">Level {d.level}</Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
