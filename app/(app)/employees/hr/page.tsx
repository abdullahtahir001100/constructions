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
import { Textarea } from '@/components/ui/textarea';
import { InputUnderline } from '@/components/ui/input-underline';
import { Heart, Plus, Search, Clock, Calendar, UserCheck, UserX, ChevronRight, ArrowUpRight as Edit, Eye, Trash2, CircleCheck as CheckCircle2, Circle as XCircle, CircleAlert as AlertCircle } from 'lucide-react';
import { mockEmployees, mockLeaves } from '@/lib/mock-data';

const leaveStatusColors: Record<string, string> = {
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  pending: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400',
};

const leaveTypeIcons: Record<string, string> = {
  sick: 'bg-rose-50 dark:bg-rose-950/30',
  casual: 'bg-blue-50 dark:bg-blue-950/30',
  earned: 'bg-emerald-50 dark:bg-emerald-950/30',
};

type SubSection = 'leaves' | 'attendance' | 'resignations';

export default function HRManagementPage() {
  const [initialLoading, setInitialLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [subSection, setSubSection] = useState<SubSection>('leaves');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedLeave, setSelectedLeave] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'detail' | 'add' | 'edit'>('list');

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const filteredLeaves = mockLeaves.filter((l) => {
    const matchSearch = l.employeeName.toLowerCase().includes(search.toLowerCase()) ||
      l.type.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || l.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const selected = mockLeaves.find(l => l.id === selectedLeave);

  // Attendance data (deterministic based on employee id)
  const attendanceData = mockEmployees.filter(e => e.status === 'active').map((emp) => {
    const seed = parseInt(emp.id.replace('EMP-', ''));
    const present = 20 + (seed % 6);
    const absent = seed % 3;
    const leave = 26 - present - absent;
    return { emp, present, absent, leave, percentage: ((present / 26) * 100).toFixed(0) };
  });

  const filteredAttendance = attendanceData.filter((a) =>
    `${a.emp.firstName} ${a.emp.lastName}`.toLowerCase().includes(search.toLowerCase())
  );

  // Leave Detail View
  if (viewMode === 'detail' && selected && subSection === 'leaves') {
    const emp = mockEmployees.find(e => e.id === selected.employeeId);
    return (
      <div className="space-y-6 animate-fade-in max-w-full">
        {initialLoading && <PageLoader />}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => setViewMode('list')}>Back to List</Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Leave Request Detail</h1>
              <p className="text-muted-foreground">{selected.employeeName} - {selected.type} leave</p>
            </div>
          </div>
          <div className="flex gap-2">
            {selected.status === 'pending' && (
              <>
                <Button variant="outline" className="text-emerald-600" onClick={() => setViewMode('list')}><CheckCircle2 className="w-4 h-4 mr-2" />Approve</Button>
                <Button variant="outline" className="text-rose-600" onClick={() => setViewMode('list')}><XCircle className="w-4 h-4 mr-2" />Reject</Button>
              </>
            )}
            <Button variant="outline" onClick={() => setViewMode('edit')}><Edit className="w-4 h-4 mr-2" />Edit</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1">
            <CardContent className="p-6 text-center">
              <div className={`w-16 h-16 rounded-xl ${leaveTypeIcons[selected.type] || 'bg-muted'} flex items-center justify-center mx-auto mb-4`}>
                <Calendar className="w-8 h-8 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-bold capitalize">{selected.type} Leave</h2>
              <p className="text-lg font-semibold text-muted-foreground mt-1">{selected.days} day{selected.days > 1 ? 's' : ''}</p>
              <Badge className={leaveStatusColors[selected.status]} variant="outline">{selected.status}</Badge>
              <div className="mt-4 pt-4 border-t space-y-3 text-sm text-left">
                <div className="flex items-center justify-between"><span className="text-muted-foreground">From</span><span className="font-medium">{selected.startDate}</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">To</span><span className="font-medium">{selected.endDate}</span></div>
                {selected.approvedBy && (
                  <div className="flex items-center justify-between"><span className="text-muted-foreground">Approved By</span><span className="font-medium">{selected.approvedBy}</span></div>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base">Employee</CardTitle></CardHeader>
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

            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base">Reason</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm">{selected.reason}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Add/Edit Leave View
  if ((viewMode === 'add' || viewMode === 'edit') && subSection === 'leaves') {
    return (
      <div className="space-y-6 animate-fade-in max-w-full">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => setViewMode('list')}>Back to List</Button>
          <h1 className="text-2xl font-bold tracking-tight">{viewMode === 'add' ? 'Apply Leave' : 'Edit Leave Request'}</h1>
        </div>

        <Card>
          <CardContent className="p-6 space-y-8">
            <div>
              <h3 className="text-base font-semibold mb-4">Leave Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Employee</Label>
                  <Select defaultValue={viewMode === 'edit' && selected ? selected.employeeId : undefined}>
                    <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                    <SelectContent>{mockEmployees.map((e) => <SelectItem key={e.id} value={e.id}>{e.firstName} {e.lastName} ({e.id})</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Leave Type</Label>
                  <Select defaultValue={viewMode === 'edit' && selected ? selected.type : undefined}>
                    <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sick">Sick Leave</SelectItem>
                      <SelectItem value="casual">Casual Leave</SelectItem>
                      <SelectItem value="earned">Earned Leave</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Start Date</Label><InputUnderline type="date" defaultValue={viewMode === 'edit' && selected ? selected.startDate : ''} /></div>
                <div className="space-y-2"><Label>End Date</Label><InputUnderline type="date" defaultValue={viewMode === 'edit' && selected ? selected.endDate : ''} /></div>
                <div className="space-y-2 md:col-span-2"><Label>Reason</Label><Textarea placeholder="Reason for leave" defaultValue={viewMode === 'edit' && selected ? selected.reason : ''} /></div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setViewMode('list')}>Cancel</Button>
              <Button onClick={() => setViewMode('list')}>{viewMode === 'add' ? 'Apply Leave' : 'Save Changes'}</Button>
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
          <h1 className="text-2xl font-bold tracking-tight">HR Management</h1>
          <p className="text-muted-foreground">Leave management, attendance, and resignations</p>
        </div>
        <Button onClick={() => { setViewMode('add'); }}><Plus className="w-4 h-4 mr-2" />Apply Leave</Button>
      </div>

      {/* Sub-section tabs */}
      <div className="flex gap-2 border-b pb-2">
        {[
          { key: 'leaves' as SubSection, label: 'Leave Requests', icon: Calendar },
          { key: 'attendance' as SubSection, label: 'Attendance', icon: UserCheck },
          { key: 'resignations' as SubSection, label: 'Resignations', icon: UserX },
        ].map((tab) => (
          <Button
            key={tab.key}
            variant={subSection === tab.key ? 'default' : 'ghost'}
            size="sm"
            onClick={() => { setSubSection(tab.key); setViewMode('list'); }}
          >
            <tab.icon className="w-4 h-4 mr-2" />
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Leaves Section */}
      {subSection === 'leaves' && (
        <>
          {/* Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card><CardContent className="p-4"><div className="text-2xl font-bold">{mockLeaves.length}</div><p className="text-xs text-muted-foreground">Total Requests</p></CardContent></Card>
            <Card><CardContent className="p-4"><div className="text-2xl font-bold text-emerald-600">{mockLeaves.filter(l => l.status === 'approved').length}</div><p className="text-xs text-muted-foreground">Approved</p></CardContent></Card>
            <Card><CardContent className="p-4"><div className="text-2xl font-bold text-amber-600">{mockLeaves.filter(l => l.status === 'pending').length}</div><p className="text-xs text-muted-foreground">Pending</p></CardContent></Card>
            <Card><CardContent className="p-4"><div className="text-2xl font-bold text-rose-600">{mockLeaves.filter(l => l.status === 'rejected').length}</div><p className="text-xs text-muted-foreground">Rejected</p></CardContent></Card>
          </div>

          {/* Search & Filters */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search by employee or type..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[130px]"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Leave Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredLeaves.map((leave) => {
              const emp = mockEmployees.find(e => e.id === leave.employeeId);
              return (
                <Card key={leave.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => { setSelectedLeave(leave.id); setViewMode('detail'); }}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        {emp ? (
                          <Avatar className="h-10 w-10"><AvatarFallback className="text-sm bg-primary/10 text-primary">{emp.firstName[0]}{emp.lastName[0]}</AvatarFallback></Avatar>
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center"><UserCheck className="w-5 h-5 text-muted-foreground" /></div>
                        )}
                        <div>
                          <h3 className="font-semibold text-sm">{leave.employeeName}</h3>
                          <p className="text-xs text-muted-foreground capitalize">{leave.type} leave</p>
                        </div>
                      </div>
                      <Badge className={leaveStatusColors[leave.status]} variant="outline">{leave.status}</Badge>
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{leave.startDate} to {leave.endDate}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{leave.days} day{leave.days > 1 ? 's' : ''}</span>
                      </div>
                    </div>

                    <p className="text-xs text-muted-foreground mt-2 truncate">{leave.reason}</p>

                    <div className="mt-3 pt-3 border-t flex items-center justify-between">
                      {leave.status === 'pending' ? (
                        <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="sm" className="h-7 text-emerald-600" onClick={() => setViewMode('list')}><CheckCircle2 className="w-3.5 h-3.5 mr-1" />Approve</Button>
                          <Button variant="ghost" size="sm" className="h-7 text-rose-600" onClick={() => setViewMode('list')}><XCircle className="w-3.5 h-3.5 mr-1" />Reject</Button>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">{leave.approvedBy ? `By ${leave.approvedBy}` : ''}</span>
                      )}
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); setSelectedLeave(leave.id); setViewMode('detail'); }}><Eye className="w-3.5 h-3.5" /></Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {/* Attendance Section */}
      {subSection === 'attendance' && (
        <>
          {/* Summary */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <Card><CardContent className="p-4"><div className="text-2xl font-bold">{attendanceData.length}</div><p className="text-xs text-muted-foreground">Active Employees</p></CardContent></Card>
            <Card><CardContent className="p-4"><div className="text-2xl font-bold text-emerald-600">{attendanceData.filter(a => parseInt(a.percentage) >= 90).length}</div><p className="text-xs text-muted-foreground">Above 90% Attendance</p></CardContent></Card>
            <Card><CardContent className="p-4"><div className="text-2xl font-bold text-rose-600">{attendanceData.filter(a => parseInt(a.percentage) < 80).length}</div><p className="text-xs text-muted-foreground">Below 80% Attendance</p></CardContent></Card>
          </div>

          {/* Search */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search employees..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Button><UserCheck className="w-4 h-4 mr-2" />Mark Attendance</Button>
          </div>

          {/* Attendance Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredAttendance.map((a) => {
              const pct = parseInt(a.percentage);
              const pctColor = pct >= 90 ? 'text-emerald-600' : pct >= 80 ? 'text-amber-600' : 'text-rose-600';
              return (
                <Card key={a.emp.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10"><AvatarFallback className="text-sm bg-primary/10 text-primary">{a.emp.firstName[0]}{a.emp.lastName[0]}</AvatarFallback></Avatar>
                        <div>
                          <h3 className="font-semibold text-sm">{a.emp.firstName} {a.emp.lastName}</h3>
                          <p className="text-xs text-muted-foreground">{a.emp.designation}</p>
                        </div>
                      </div>
                      <span className={`text-lg font-bold ${pctColor}`}>{a.percentage}%</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-3">
                      <div className="text-center p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
                        <p className="text-lg font-bold text-emerald-600">{a.present}</p>
                        <p className="text-[10px] text-muted-foreground">Present</p>
                      </div>
                      <div className="text-center p-2 rounded-lg bg-rose-50 dark:bg-rose-950/30">
                        <p className="text-lg font-bold text-rose-600">{a.absent}</p>
                        <p className="text-[10px] text-muted-foreground">Absent</p>
                      </div>
                      <div className="text-center p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30">
                        <p className="text-lg font-bold text-amber-600">{a.leave}</p>
                        <p className="text-[10px] text-muted-foreground">Leave</p>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t">
                      <div className="w-full bg-muted rounded-full h-2">
                        <div className={`h-2 rounded-full ${pct >= 90 ? 'bg-emerald-500' : pct >= 80 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${a.percentage}%` }} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {/* Resignations Section */}
      {subSection === 'resignations' && (
        <Card>
          <CardContent className="p-8">
            <div className="flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <UserX className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm font-medium">No resignation records</p>
                <p className="text-xs mt-1">All active employees have no pending resignations</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
