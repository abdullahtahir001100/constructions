'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageLoader } from '@/components/ui/page-loader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ArrowLeft, Search, LayoutGrid, List, Printer, Download, Plus, ArrowRightLeft, Clock, CircleCheck as CheckCircle2, Circle as XCircle, User, Building2, Briefcase, CalendarDays, FileText } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import { mockEmployees, mockDepartments, mockDesignations } from '@/lib/mock-data';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type DisplayMode = 'card' | 'table';
type ReassignStatus = 'pending' | 'approved' | 'rejected';

interface ReassignRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  fromDepartment: string;
  toDepartment: string;
  fromDesignation: string;
  toDesignation: string;
  effectiveDate: string;
  status: ReassignStatus;
  reason: string;
}

// ---------------------------------------------------------------------------
// Mock data
// ---------------------------------------------------------------------------

const mockReassignRecords: ReassignRecord[] = [
  {
    id: 'RA-001',
    employeeId: 'EMP-001',
    employeeName: 'Rajesh Kumar',
    fromDepartment: 'Engineering',
    toDepartment: 'Management',
    fromDesignation: 'Site Engineer',
    toDesignation: 'Project Manager',
    effectiveDate: '2026-06-01',
    status: 'pending',
    reason: 'Promotion to Project Manager role for Sunrise Towers',
  },
  {
    id: 'RA-002',
    employeeId: 'EMP-006',
    employeeName: 'Deepa Nair',
    fromDepartment: 'Accounts',
    toDepartment: 'HR',
    fromDesignation: 'Junior Accountant',
    toDesignation: 'HR Manager',
    effectiveDate: '2026-05-20',
    status: 'approved',
    reason: 'Transfer to HR department due to staff shortage',
  },
  {
    id: 'RA-003',
    employeeId: 'EMP-005',
    employeeName: 'Vikram Singh',
    fromDepartment: 'Engineering',
    toDepartment: 'Purchase',
    fromDesignation: 'Civil Engineer',
    toDesignation: 'Purchase Officer',
    effectiveDate: '2026-04-15',
    status: 'rejected',
    reason: 'Request for department transfer - not approved by management',
  },
  {
    id: 'RA-004',
    employeeId: 'EMP-002',
    employeeName: 'Priya Sharma',
    fromDepartment: 'Accounts',
    toDepartment: 'Management',
    fromDesignation: 'Senior Accountant',
    toDesignation: 'Project Manager',
    effectiveDate: '2026-07-01',
    status: 'pending',
    reason: 'Promotion based on performance review Q1 2026',
  },
  {
    id: 'RA-005',
    employeeId: 'EMP-008',
    employeeName: 'Meena Gupta',
    fromDepartment: 'Purchase',
    toDepartment: 'Accounts',
    fromDesignation: 'Purchase Officer',
    toDesignation: 'Senior Accountant',
    effectiveDate: '2026-05-01',
    status: 'approved',
    reason: 'Skills realignment - accounting background',
  },
];

const statusConfig: Record<ReassignStatus, { label: string; color: string; icon: React.ElementType }> = {
  pending: { label: 'Pending', color: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400', icon: Clock },
  approved: { label: 'Approved', color: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400', icon: CheckCircle2 },
  rejected: { label: 'Rejected', color: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400', icon: XCircle },
};

const downloadFormats = [
  { label: 'Excel (.xlsx)', ext: 'xlsx' },
  { label: 'PDF', ext: 'pdf' },
  { label: 'CSV', ext: 'csv' },
];

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export default function EmployeeReassignPage() {
  const searchParams = useSearchParams();
  const preselectedEmployee = searchParams.get('employee') || '';

  const [initialLoading, setInitialLoading] = useState(true);
  const [displayMode, setDisplayMode] = useState<DisplayMode>('card');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [showNewForm, setShowNewForm] = useState(false);

  // New reassignment form state
  const [newEmployeeId, setNewEmployeeId] = useState(preselectedEmployee);
  const [newToDepartment, setNewToDepartment] = useState('');
  const [newToDesignation, setNewToDesignation] = useState('');
  const [newEffectiveDate, setNewEffectiveDate] = useState('');
  const [newReason, setNewReason] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const selectedEmployee = mockEmployees.find((e) => e.id === newEmployeeId);

  // Filtered records
  const filteredRecords = useMemo(() => {
    return mockReassignRecords.filter((r) => {
      const matchesSearch =
        r.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.reason.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
      const matchesDepartment =
        departmentFilter === 'all' ||
        r.fromDepartment === departmentFilter ||
        r.toDepartment === departmentFilter;
      return matchesSearch && matchesStatus && matchesDepartment;
    });
  }, [searchQuery, statusFilter, departmentFilter]);

  // Summary cards
  const totalRecords = mockReassignRecords.length;
  const pendingCount = mockReassignRecords.filter((r) => r.status === 'pending').length;
  const approvedCount = mockReassignRecords.filter((r) => r.status === 'approved').length;
  const rejectedCount = mockReassignRecords.filter((r) => r.status === 'rejected').length;

  const handlePrint = () => {
    toast.info('Printing Employee Reassignment Report');
  };

  const handleDownload = (format: typeof downloadFormats[0]) => {
    toast.success(`Downloading as ${format.label}`);
  };

  const handleSubmitReassignment = () => {
    if (!newEmployeeId || !newToDepartment || !newToDesignation || !newEffectiveDate) {
      toast.error('Please fill in all required fields');
      return;
    }
    toast.success('Reassignment request submitted successfully', {
      description: `Employee ${selectedEmployee?.firstName} ${selectedEmployee?.lastName} to ${newToDepartment}`,
    });
    setShowNewForm(false);
    setNewEmployeeId('');
    setNewToDepartment('');
    setNewToDesignation('');
    setNewEffectiveDate('');
    setNewReason('');
  };

  return (
    <div className="max-w-full animate-fade-in space-y-6">
      {initialLoading && <PageLoader />}

      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/employees" className="hover:text-primary">Employees</Link>
        <span>/</span>
        <span className="text-foreground font-medium">Reassignment</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => window.history.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" />Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <ArrowRightLeft className="w-6 h-6 text-primary" />
              Employee Reassignment
            </h1>
            <p className="text-muted-foreground">Manage department and designation transfers</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="w-3.5 h-3.5 mr-1" />Print
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Download className="w-3.5 h-3.5 mr-1" />Download
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {downloadFormats.map((format) => (
                <DropdownMenuItem key={format.ext} onClick={() => handleDownload(format)}>
                  {format.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm" onClick={() => setShowNewForm(!showNewForm)}>
            <Plus className="w-3.5 h-3.5 mr-1" />New Reassignment
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <ArrowRightLeft className="w-4 h-4 text-blue-600" />
              <div>
                <p className="text-xl font-bold">{totalRecords}</p>
                <p className="text-xs text-muted-foreground">Total Reassignments</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600" />
              <div>
                <p className="text-xl font-bold">{pendingCount}</p>
                <p className="text-xs text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <div>
                <p className="text-xl font-bold">{approvedCount}</p>
                <p className="text-xs text-muted-foreground">Approved</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <XCircle className="w-4 h-4 text-rose-600" />
              <div>
                <p className="text-xl font-bold">{rejectedCount}</p>
                <p className="text-xs text-muted-foreground">Rejected</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* New Reassignment Form */}
      {showNewForm && (
        <Card className="border-primary/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Plus className="w-4 h-4 text-primary" />
              New Reassignment Request
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Select Employee */}
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Employee *</label>
                <Select value={newEmployeeId} onValueChange={setNewEmployeeId}>
                  <SelectTrigger><SelectValue placeholder="Select Employee" /></SelectTrigger>
                  <SelectContent>
                    {mockEmployees.map((emp) => (
                      <SelectItem key={emp.id} value={emp.id}>
                        {emp.firstName} {emp.lastName} ({emp.id})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* From Department (auto-fill) */}
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">From Department</label>
                <Input
                  value={selectedEmployee ? selectedEmployee.department : ''}
                  readOnly
                  className="bg-muted"
                  placeholder="Auto-filled from employee"
                />
              </div>

              {/* From Designation (auto-fill) */}
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">From Designation</label>
                <Input
                  value={selectedEmployee ? selectedEmployee.designation : ''}
                  readOnly
                  className="bg-muted"
                  placeholder="Auto-filled from employee"
                />
              </div>

              {/* To Department */}
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">To Department *</label>
                <Select value={newToDepartment} onValueChange={(val) => { setNewToDepartment(val); setNewToDesignation(''); }}>
                  <SelectTrigger><SelectValue placeholder="Select Department" /></SelectTrigger>
                  <SelectContent>
                    {mockDepartments.map((dept) => (
                      <SelectItem key={dept.id} value={dept.name}>{dept.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* To Designation */}
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">To Designation *</label>
                <Select value={newToDesignation} onValueChange={setNewToDesignation}>
                  <SelectTrigger><SelectValue placeholder="Select Designation" /></SelectTrigger>
                  <SelectContent>
                    {mockDesignations
                      .filter((d) => !newToDepartment || d.department === newToDepartment)
                      .map((des) => (
                        <SelectItem key={des.id} value={des.title}>{des.title}</SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Effective Date */}
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Effective Date *</label>
                <Input type="date" value={newEffectiveDate} onChange={(e) => setNewEffectiveDate(e.target.value)} />
              </div>

              {/* Reason */}
              <div className="md:col-span-2 lg:col-span-3">
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Reason</label>
                <Input
                  value={newReason}
                  onChange={(e) => setNewReason(e.target.value)}
                  placeholder="Enter reason for reassignment"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 mt-4">
              <Button size="sm" onClick={handleSubmitReassignment}>
                Submit Request
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowNewForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="pt-4 pb-4">
          <div className="flex flex-col lg:flex-row gap-3 items-end">
            <div className="flex-1 min-w-0">
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, ID, or reason..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div className="w-full lg:w-[180px]">
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Status</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-full lg:w-[180px]">
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Department</label>
              <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {mockDepartments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.name}>{dept.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant={displayMode === 'card' ? 'default' : 'outline'}
                size="icon"
                onClick={() => setDisplayMode('card')}
                title="Card view"
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>
              <Button
                variant={displayMode === 'table' ? 'default' : 'outline'}
                size="icon"
                onClick={() => setDisplayMode('table')}
                title="Table view"
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results count */}
      <p className="text-sm text-muted-foreground">{filteredRecords.length} reassignment records found</p>

      {/* Card View */}
      {displayMode === 'card' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredRecords.map((record) => {
            const config = statusConfig[record.status];
            const StatusIcon = config.icon;
            return (
              <Card key={record.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-muted-foreground">{record.id}</span>
                      <Badge className={config.color} variant="outline">
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {config.label}
                      </Badge>
                    </div>
                  </div>

                  {/* Employee Name */}
                  <div className="flex items-center gap-2 mb-3">
                    <User className="w-4 h-4 text-primary" />
                    <Link href={`/employees/${record.employeeId}`} className="text-sm font-semibold text-primary hover:underline">
                      {record.employeeName}
                    </Link>
                  </div>

                  {/* From / To */}
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      <div className="flex items-center gap-1 flex-wrap">
                        <Link href={`/employees/departments`} className="text-muted-foreground hover:text-primary">{record.fromDepartment}</Link>
                        <span className="text-muted-foreground">&rarr;</span>
                        <span className="font-medium text-primary">{record.toDepartment}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      <div className="flex items-center gap-1 flex-wrap">
                        <span className="text-muted-foreground">{record.fromDesignation}</span>
                        <span className="text-muted-foreground">&rarr;</span>
                        <span className="font-medium">{record.toDesignation}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <CalendarDays className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      <span className="text-muted-foreground">{record.effectiveDate}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <FileText className="w-3.5 h-3.5 text-muted-foreground shrink-0 mt-0.5" />
                      <span className="text-muted-foreground text-xs line-clamp-2">{record.reason}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Table View */}
      {displayMode === 'table' && (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Employee</TableHead>
                  <TableHead>From Dept</TableHead>
                  <TableHead>To Dept</TableHead>
                  <TableHead>From Designation</TableHead>
                  <TableHead>To Designation</TableHead>
                  <TableHead>Effective Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Reason</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.map((record) => {
                  const config = statusConfig[record.status];
                  const StatusIcon = config.icon;
                  return (
                    <TableRow key={record.id}>
                      <TableCell className="font-mono text-xs">{record.id}</TableCell>
                      <TableCell>
                        <Link href={`/employees/${record.employeeId}`} className="font-medium text-primary hover:underline">
                          {record.employeeName}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link href={`/employees/departments`} className="text-muted-foreground hover:text-primary">
                          {record.fromDepartment}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link href={`/employees/departments`} className="font-medium hover:text-primary">
                          {record.toDepartment}
                        </Link>
                      </TableCell>
                      <TableCell>{record.fromDesignation}</TableCell>
                      <TableCell className="font-medium">{record.toDesignation}</TableCell>
                      <TableCell>{record.effectiveDate}</TableCell>
                      <TableCell>
                        <Badge className={config.color} variant="outline">
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {config.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs max-w-[200px] truncate">{record.reason}</TableCell>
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
