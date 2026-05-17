'use client';

import { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageLoader } from '@/components/ui/page-loader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { HardHat, Plus, Search, Clock, IndianRupee, Calendar, UserCheck, UserX, Timer, ArrowRightLeft, Wallet, Download, CircleCheck as CheckCircle2, ArrowLeft, CreditCard as Edit, Trash2, Eye, LayoutGrid, List } from 'lucide-react';
import { mockLabour, mockAttendance, mockAdvances } from '@/lib/mock-data';

const labourSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phone: z.string().min(1, 'Phone is required'),
  trade: z.string().min(1, 'Trade is required'),
  dailyWage: z.coerce.number().positive('Daily wage must be > 0'),
  overtimeRate: z.coerce.number().min(0, 'Overtime rate must be >= 0').optional(),
  contractor: z.string().optional(),
  project: z.string().optional(),
  address: z.string().optional(),
  aadhaar: z.string().optional(),
  status: z.enum(['active', 'inactive']),
  bankName: z.string().optional(),
  bankAccount: z.string().optional(),
  emergencyContact: z.string().optional(),
});

type LabourFormData = z.infer<typeof labourSchema>;

type ViewMode = 'list' | 'detail' | 'add' | 'edit' | 'attendance-day';

const tradeColors: Record<string, string> = {
  mason: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/30 dark:text-orange-400',
  carpenter: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  electrician: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400',
  plumber: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/30 dark:text-teal-400',
  painter: 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/30 dark:text-pink-400',
  helper: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-950/30 dark:text-slate-400',
  barbender: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400',
  operator: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  welder: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/30 dark:text-violet-400',
  other: 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-950/30 dark:text-gray-400',
};

const attendanceStatusColors: Record<string, string> = {
  present: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400',
  absent: 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400',
  'half-day': 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400',
  overtime: 'bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400',
};

const trades = ['mason', 'carpenter', 'electrician', 'plumber', 'painter', 'helper', 'barbender', 'operator', 'welder', 'other'];
const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface DayAttendance {
  labourId: string;
  name: string;
  trade: string;
  status: 'present' | 'absent' | 'half-day' | 'overtime';
  checkIn: string;
  checkOut: string;
}

export default function LabourPage() {
  const [initialLoading, setInitialLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [activeTab, setActiveTab] = useState('directory');

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);
  const [search, setSearch] = useState('');
  const [tradeFilter, setTradeFilter] = useState('all');
  const [selectedLabourId, setSelectedLabourId] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [projectFilter, setProjectFilter] = useState('all');
  const [displayMode, setDisplayMode] = useState<'card' | 'table'>('card');

  // Attendance state for the day view
  const [dayAttendance, setDayAttendance] = useState<DayAttendance[]>([]);

  // Form state for add/edit
  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<LabourFormData>({
    resolver: zodResolver(labourSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
      trade: 'mason',
      dailyWage: 0,
      overtimeRate: 0,
      contractor: '',
      project: '',
      address: '',
      aadhaar: '',
      status: 'active',
      bankName: '',
      bankAccount: '',
      emergencyContact: '',
    },
  });

  // Advance form state
  const [showAdvanceForm, setShowAdvanceForm] = useState(false);
  const [advanceForm, setAdvanceForm] = useState({
    labourId: '', amount: '', date: '', deductionStart: '', monthlyDeduction: '', notes: '',
  });

  const labour = mockLabour;
  const attendance = mockAttendance;
  const advances = mockAdvances;

  const filtered = labour.filter((l) => {
    const matchSearch = `${l.firstName} ${l.lastName} ${l.id}`.toLowerCase().includes(search.toLowerCase());
    const matchTrade = tradeFilter === 'all' || l.trade === tradeFilter;
    return matchSearch && matchTrade;
  });

  const selectedLabour = labour.find((l) => l.id === selectedLabourId);

  // Calendar helpers
  const calendarDays = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const startOffset = firstDay.getDay();
    const totalDays = lastDay.getDate();
    const days: (number | null)[] = [];
    for (let i = 0; i < startOffset; i++) days.push(null);
    for (let i = 1; i <= totalDays; i++) days.push(i);
    return days;
  }, [currentMonth, currentYear]);

  const monthName = new Date(currentYear, currentMonth).toLocaleString('default', { month: 'long', year: 'numeric' });

  // Mock attendance data for each calendar day
  const getDayAttendanceSummary = (day: number) => {
    const seed = day * 7 + currentMonth * 31 + currentYear;
    const total = labour.filter((l) => l.status === 'active').length;
    const present = Math.max(1, Math.floor(total * (0.5 + (seed % 5) * 0.1)));
    const absent = Math.max(0, Math.floor(total * 0.1 + (seed % 3)));
    const halfDay = Math.max(0, total - present - absent);
    return { present, absent, halfDay, total };
  };

  const handleViewDetail = (id: string) => {
    setSelectedLabourId(id);
    setViewMode('detail');
  };

  const handleAdd = () => {
    reset({
      firstName: '',
      lastName: '',
      phone: '',
      trade: 'mason',
      dailyWage: 0,
      overtimeRate: 0,
      contractor: '',
      project: '',
      address: '',
      aadhaar: '',
      status: 'active',
      bankName: '',
      bankAccount: '',
      emergencyContact: '',
    });
    setViewMode('add');
  };

  const handleEdit = (id: string) => {
    const l = labour.find((x) => x.id === id);
    if (l) {
      reset({
        firstName: l.firstName,
        lastName: l.lastName,
        phone: l.phone,
        trade: l.trade,
        dailyWage: l.dailyWage,
        overtimeRate: l.overtimeRate,
        contractor: l.contractor || '',
        project: l.project || '',
        address: l.address || '',
        aadhaar: l.aadhaar || '',
        status: l.status as 'active' | 'inactive',
        bankName: '',
        bankAccount: '',
        emergencyContact: '',
      });
      setSelectedLabourId(id);
      setViewMode('edit');
    }
  };

  const handleDayClick = (day: number) => {
    const date = new Date(currentYear, currentMonth, day);
    setSelectedDay(date);
    // Initialize attendance for all active labour
    const initial: DayAttendance[] = labour
      .filter((l) => l.status === 'active')
      .map((l) => ({
        labourId: l.id,
        name: `${l.firstName} ${l.lastName}`,
        trade: l.trade,
        status: 'present' as const,
        checkIn: '08:00',
        checkOut: '17:00',
      }));
    setDayAttendance(initial);
    setViewMode('attendance-day');
  };

  const updateDayAttendance = (labourId: string, field: keyof DayAttendance, value: string) => {
    setDayAttendance((prev) =>
      prev.map((a) => (a.labourId === labourId ? { ...a, [field]: value } : a))
    );
  };

  const toggleAttendanceStatus = (labourId: string) => {
    setDayAttendance((prev) =>
      prev.map((a) => {
        if (a.labourId !== labourId) return a;
        const cycle: Array<'present' | 'absent' | 'half-day' | 'overtime'> = ['present', 'absent', 'half-day', 'overtime'];
        const idx = cycle.indexOf(a.status);
        const next = cycle[(idx + 1) % cycle.length];
        return { ...a, status: next };
      })
    );
  };

  const prevMonth = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(currentYear - 1); }
    else setCurrentMonth(currentMonth - 1);
  };

  const nextMonth = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(currentYear + 1); }
    else setCurrentMonth(currentMonth + 1);
  };

  // Wage sheet data
  const wageSheetData = useMemo(() => {
    return labour.filter((l) => l.status === 'active').map((l) => {
      const days = 5 + (l.id.charCodeAt(l.id.length - 1) % 3);
      const otHrs = 2 + (l.id.charCodeAt(l.id.length - 1) % 8);
      const basic = days * l.dailyWage;
      const otAmt = otHrs * l.overtimeRate;
      const advance = advances.find((a) => a.labourId === l.id && a.status === 'active');
      const advanceDed = advance ? advance.monthlyDeduction : 0;
      const net = basic + otAmt - advanceDed;
      return { ...l, days, otHrs, basic, otAmt, advanceDed, net };
    });
  }, [labour, advances]);

  const wageTotals = useMemo(() => {
    return wageSheetData.reduce(
      (acc, w) => ({
        days: acc.days + w.days,
        otHrs: acc.otHrs + w.otHrs,
        basic: acc.basic + w.basic,
        otAmt: acc.otAmt + w.otAmt,
        advanceDed: acc.advanceDed + w.advanceDed,
        net: acc.net + w.net,
      }),
      { days: 0, otHrs: 0, basic: 0, otAmt: 0, advanceDed: 0, net: 0 }
    );
  }, [wageSheetData]);

  // Site allocation data
  const allocationData = labour.filter((l) => l.status === 'active' && l.project);

  // Unique projects for filter
  const uniqueProjects = Array.from(new Set(labour.map((l) => l.project).filter(Boolean)));

  // ==================== RENDER: ATTENDANCE DAY ====================
  if (viewMode === 'attendance-day' && selectedDay) {
    const dayStr = selectedDay.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const presentCount = dayAttendance.filter((a) => a.status === 'present' || a.status === 'overtime').length;
    const absentCount = dayAttendance.filter((a) => a.status === 'absent').length;
    const halfDayCount = dayAttendance.filter((a) => a.status === 'half-day').length;
    const overtimeCount = dayAttendance.filter((a) => a.status === 'overtime').length;

    return (
      <div className="max-w-full animate-fade-in space-y-6">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => setViewMode('list')}>
            <ArrowLeft className="w-4 h-4 mr-2" />Back to Calendar
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Mark Attendance</h1>
            <p className="text-muted-foreground">{dayStr}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Card><CardContent className="p-4"><div className="flex items-center gap-2"><UserCheck className="w-4 h-4 text-emerald-600" /><div><p className="text-xl font-bold">{presentCount}</p><p className="text-xs text-muted-foreground">Present</p></div></div></CardContent></Card>
          <Card><CardContent className="p-4"><div className="flex items-center gap-2"><UserX className="w-4 h-4 text-rose-600" /><div><p className="text-xl font-bold">{absentCount}</p><p className="text-xs text-muted-foreground">Absent</p></div></div></CardContent></Card>
          <Card><CardContent className="p-4"><div className="flex items-center gap-2"><Clock className="w-4 h-4 text-amber-600" /><div><p className="text-xl font-bold">{halfDayCount}</p><p className="text-xs text-muted-foreground">Half Day</p></div></div></CardContent></Card>
          <Card><CardContent className="p-4"><div className="flex items-center gap-2"><Timer className="w-4 h-4 text-blue-600" /><div><p className="text-xl font-bold">{overtimeCount}</p><p className="text-xs text-muted-foreground">Overtime</p></div></div></CardContent></Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Labour Attendance</CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => {
                  setDayAttendance((prev) => prev.map((a) => ({ ...a, status: 'present' as const, checkIn: '08:00', checkOut: '17:00' })));
                }}>Mark All Present</Button>
                <Button size="sm" onClick={() => setViewMode('list')}>
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1" />Save Attendance
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs font-medium">Labour</TableHead>
                  <TableHead className="text-xs font-medium">Trade</TableHead>
                  <TableHead className="text-xs font-medium text-center">Status</TableHead>
                  <TableHead className="text-xs font-medium">Check In</TableHead>
                  <TableHead className="text-xs font-medium">Check Out</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dayAttendance.map((a) => (
                  <TableRow key={a.labourId} className="hover:bg-muted/30">
                    <TableCell className="font-medium text-sm">{a.name}</TableCell>
                    <TableCell><Badge className={tradeColors[a.trade] || tradeColors.other} variant="outline">{a.trade}</Badge></TableCell>
                    <TableCell className="text-center">
                      <button
                        onClick={() => toggleAttendanceStatus(a.labourId)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border cursor-pointer transition-colors hover:opacity-80"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        <Badge className={attendanceStatusColors[a.status]} variant="outline">
                          {a.status === 'present' && <UserCheck className="w-3 h-3 mr-1" />}
                          {a.status === 'absent' && <UserX className="w-3 h-3 mr-1" />}
                          {a.status === 'half-day' && <Clock className="w-3 h-3 mr-1" />}
                          {a.status === 'overtime' && <Timer className="w-3 h-3 mr-1" />}
                          {a.status}
                        </Badge>
                        <span className="text-muted-foreground text-[10px]">tap to cycle</span>
                      </button>
                    </TableCell>
                    <TableCell>
                      <Input
                        type="time"
                        value={a.checkIn}
                        onChange={(e) => updateDayAttendance(a.labourId, 'checkIn', e.target.value)}
                        className="w-28 h-8 text-xs"
                        disabled={a.status === 'absent'}
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="time"
                        value={a.checkOut}
                        onChange={(e) => updateDayAttendance(a.labourId, 'checkOut', e.target.value)}
                        className="w-28 h-8 text-xs"
                        disabled={a.status === 'absent'}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ==================== RENDER: ADD/EDIT ====================
  if (viewMode === 'add' || viewMode === 'edit') {
    const isEdit = viewMode === 'edit';
    const onSubmit = (data: LabourFormData) => {
      setViewMode(isEdit ? 'detail' : 'list');
    };

    return (
      <div className="animate-fade-in space-y-6">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => setViewMode(isEdit ? 'detail' : 'list')}>
            <ArrowLeft className="w-4 h-4 mr-2" />{isEdit ? 'Back to Detail' : 'Back to Directory'}
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{isEdit ? 'Edit Labour' : 'Register New Labour'}</h1>
            <p className="text-muted-foreground">{isEdit ? `Editing ${selectedLabour?.firstName} ${selectedLabour?.lastName}` : 'Add a new labour to the workforce'}</p>
          </div>
        </div>

        <Card>
          <CardHeader><CardTitle className="text-base">Personal Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>First Name</Label>
                <Input placeholder="First name" {...register('firstName')} />
                {errors.firstName && <p className="text-xs text-destructive">{errors.firstName.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Last Name</Label>
                <Input placeholder="Last name" {...register('lastName')} />
                {errors.lastName && <p className="text-xs text-destructive">{errors.lastName.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input placeholder="+91 XXXXX XXXXX" {...register('phone')} />
                {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Aadhaar Number</Label>
                <Input placeholder="XXXX-XXXX-XXXX" {...register('aadhaar')} />
              </div>
              <div className="space-y-2">
                <Label>Address</Label>
                <Input placeholder="Village / City" {...register('address')} />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Emergency Contact</Label>
                <Input placeholder="+91 XXXXX XXXXX" {...register('emergencyContact')} />
              </div>
              <div className="flex items-center gap-3 pt-6">
                <Switch checked={watch('status') === 'active'} onCheckedChange={(checked) => setValue('status', checked ? 'active' : 'inactive')} />
                <Label>Active</Label>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Trade & Wage Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Trade</Label>
                <Select onValueChange={(v) => setValue('trade', v)} defaultValue={watch('trade')}>
                  <SelectTrigger><SelectValue placeholder="Select trade" /></SelectTrigger>
                  <SelectContent>
                    {trades.map((t) => <SelectItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>)}
                  </SelectContent>
                </Select>
                {errors.trade && <p className="text-xs text-destructive">{errors.trade.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Daily Wage</Label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input type="number" placeholder="0" {...register('dailyWage')} className="pl-9" />
                </div>
                {errors.dailyWage && <p className="text-xs text-destructive">{errors.dailyWage.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Overtime Rate / hr</Label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input type="number" placeholder="0" {...register('overtimeRate')} className="pl-9" />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Contractor (if applicable)</Label>
                <Input placeholder="Contractor name" {...register('contractor')} />
              </div>
              <div className="space-y-2">
                <Label>Project Assignment</Label>
                <Select onValueChange={(v) => setValue('project', v === 'none' ? '' : v)} defaultValue={watch('project') || 'none'}>
                  <SelectTrigger><SelectValue placeholder="Select project" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Unassigned</SelectItem>
                    {uniqueProjects.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Bank Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Bank Name</Label>
                <Input placeholder="Bank name" {...register('bankName')} />
              </div>
              <div className="space-y-2">
                <Label>Bank Account Number</Label>
                <Input placeholder="XXXX-XXXX-XXXX" {...register('bankAccount')} />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setViewMode(isEdit ? 'detail' : 'list')}>Cancel</Button>
          <Button onClick={handleSubmit(onSubmit)}>
            <CheckCircle2 className="w-4 h-4 mr-2" />{isEdit ? 'Save Changes' : 'Register Labour'}
          </Button>
        </div>
      </div>
    );
  }

  // ==================== RENDER: DETAIL ====================
  if (viewMode === 'detail' && selectedLabour) {
    const l = selectedLabour;
    return (
      <div className="animate-fade-in space-y-6">
        {initialLoading && <PageLoader />}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={() => setViewMode('list')}>
              <ArrowLeft className="w-4 h-4 mr-2" />Back to Directory
            </Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{l.firstName} {l.lastName}</h1>
              <p className="text-muted-foreground">{l.id} &middot; {l.trade}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => handleEdit(l.id)}>
              <Edit className="w-4 h-4 mr-2" />Edit
            </Button>
            <Button variant="outline" size="sm" className="text-rose-600 hover:text-rose-700">
              <Trash2 className="w-4 h-4 mr-2" />Deactivate
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Card><CardContent className="p-4"><div className="flex items-center gap-2"><IndianRupee className="w-4 h-4 text-emerald-600" /><div><p className="text-xl font-bold">{'\u20B9'}{l.dailyWage}</p><p className="text-xs text-muted-foreground">Daily Wage</p></div></div></CardContent></Card>
          <Card><CardContent className="p-4"><div className="flex items-center gap-2"><Timer className="w-4 h-4 text-amber-600" /><div><p className="text-xl font-bold">{'\u20B9'}{l.overtimeRate}</p><p className="text-xs text-muted-foreground">OT Rate/hr</p></div></div></CardContent></Card>
          <Card><CardContent className="p-4"><div className="flex items-center gap-2"><HardHat className="w-4 h-4 text-blue-600" /><div><p className="text-xl font-bold">{l.project || 'N/A'}</p><p className="text-xs text-muted-foreground">Project</p></div></div></CardContent></Card>
          <Card><CardContent className="p-4"><div className="flex items-center gap-2"><UserCheck className={`w-4 h-4 ${l.status === 'active' ? 'text-emerald-600' : 'text-rose-600'}`} /><div><p className="text-xl font-bold capitalize">{l.status}</p><p className="text-xs text-muted-foreground">Status</p></div></div></CardContent></Card>
        </div>

        <Card>
          <CardHeader><CardTitle className="text-base">Personal Information</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Full Name</p>
                <p className="font-medium">{l.firstName} {l.lastName}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Phone</p>
                <p className="font-medium">{l.phone}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Aadhaar</p>
                <p className="font-medium">{l.aadhaar || 'Not provided'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Address</p>
                <p className="font-medium">{l.address || 'Not provided'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Trade</p>
                <p className="font-medium"><Badge className={tradeColors[l.trade]} variant="outline">{l.trade}</Badge></p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Contractor</p>
                <p className="font-medium">{l.contractor || 'Direct'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Wage & Bank Details</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Daily Wage</p>
                <p className="font-medium">{'\u20B9'}{l.dailyWage}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Overtime Rate</p>
                <p className="font-medium">{'\u20B9'}{l.overtimeRate}/hr</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Project Assignment</p>
                <p className="font-medium">{l.project || 'Unassigned'}</p>
              </div>
            </div>
            <Separator className="my-4" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Bank Name</p>
                <p className="font-medium text-muted-foreground italic">Not provided</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Bank Account</p>
                <p className="font-medium text-muted-foreground italic">Not provided</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Advances</CardTitle></CardHeader>
          <CardContent className="p-0">
            {advances.filter((a) => a.labourId === l.id).length === 0 ? (
              <div className="p-6 text-center text-muted-foreground text-sm">No advances found for this labour.</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="text-xs font-medium">Amount</TableHead>
                    <TableHead className="text-xs font-medium">Date</TableHead>
                    <TableHead className="text-xs font-medium">Monthly Deduction</TableHead>
                    <TableHead className="text-xs font-medium">Remaining</TableHead>
                    <TableHead className="text-xs font-medium">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {advances.filter((a) => a.labourId === l.id).map((a) => (
                    <TableRow key={a.id}>
                      <TableCell className="font-medium">{'\u20B9'}{a.amount.toLocaleString()}</TableCell>
                      <TableCell>{a.date}</TableCell>
                      <TableCell>{'\u20B9'}{a.monthlyDeduction.toLocaleString()}</TableCell>
                      <TableCell className="font-medium">{'\u20B9'}{a.remaining.toLocaleString()}</TableCell>
                      <TableCell><Badge variant={a.status === 'completed' ? 'default' : 'secondary'} className="text-xs">{a.status}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // ==================== RENDER: ADVANCE FORM ====================
  if (showAdvanceForm) {
    return (
      <div className="animate-fade-in space-y-6">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => setShowAdvanceForm(false)}>
            <ArrowLeft className="w-4 h-4 mr-2" />Back to Advances
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">New Advance</h1>
            <p className="text-muted-foreground">Record a new advance payment to labour</p>
          </div>
        </div>

        <Card>
          <CardHeader><CardTitle className="text-base">Advance Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Labour</Label>
                <Select value={advanceForm.labourId} onValueChange={(v) => setAdvanceForm({ ...advanceForm, labourId: v })}>
                  <SelectTrigger><SelectValue placeholder="Select labour" /></SelectTrigger>
                  <SelectContent>
                    {labour.filter((l) => l.status === 'active').map((l) => (
                      <SelectItem key={l.id} value={l.id}>{l.firstName} {l.lastName} ({l.id})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Amount</Label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input type="number" placeholder="0" value={advanceForm.amount} onChange={(e) => setAdvanceForm({ ...advanceForm, amount: e.target.value })} className="pl-9" />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Date</Label>
                <Input type="date" value={advanceForm.date} onChange={(e) => setAdvanceForm({ ...advanceForm, date: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Deduction Start</Label>
                <Input type="date" value={advanceForm.deductionStart} onChange={(e) => setAdvanceForm({ ...advanceForm, deductionStart: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Monthly Deduction</Label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input type="number" placeholder="0" value={advanceForm.monthlyDeduction} onChange={(e) => setAdvanceForm({ ...advanceForm, monthlyDeduction: e.target.value })} className="pl-9" />
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Input placeholder="Reason for advance" value={advanceForm.notes} onChange={(e) => setAdvanceForm({ ...advanceForm, notes: e.target.value })} />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setShowAdvanceForm(false)}>Cancel</Button>
          <Button onClick={() => setShowAdvanceForm(false)}>
            <CheckCircle2 className="w-4 h-4 mr-2" />Record Advance
          </Button>
        </div>
      </div>
    );
  }

  // ==================== RENDER: MAIN LIST ====================
  const presentCount = labour.filter((l) => l.status === 'active').length;
  const absentCount = labour.filter((l) => l.status === 'inactive').length;
  const totalOvertime = 12.5;
  const todayWages = labour.filter((l) => l.status === 'active').reduce((s, l) => s + l.dailyWage, 0);

  return (
    <div className="max-w-full animate-fade-in space-y-6">
      {initialLoading && <PageLoader />}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Labour Management</h1>
          <p className="text-muted-foreground">Track labour workforce, attendance, and wages</p>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="w-4 h-4 mr-2" />Register Labour
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Card><CardContent className="p-4"><div className="flex items-center gap-2"><UserCheck className="w-4 h-4 text-emerald-600" /><div><p className="text-xl font-bold">{presentCount}</p><p className="text-xs text-muted-foreground">Active Labour</p></div></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center gap-2"><UserX className="w-4 h-4 text-rose-600" /><div><p className="text-xl font-bold">{absentCount}</p><p className="text-xs text-muted-foreground">Inactive</p></div></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center gap-2"><HardHat className="w-4 h-4 text-blue-600" /><div><p className="text-xl font-bold">{labour.length}</p><p className="text-xs text-muted-foreground">Total Registered</p></div></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center gap-2"><Timer className="w-4 h-4 text-amber-600" /><div><p className="text-xl font-bold">{totalOvertime}h</p><p className="text-xs text-muted-foreground">Overtime Today</p></div></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center gap-2"><Wallet className="w-4 h-4 text-teal-600" /><div><p className="text-xl font-bold">{'\u20B9'}{todayWages.toLocaleString()}</p><p className="text-xs text-muted-foreground">Today&apos;s Wages</p></div></div></CardContent></Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="directory">Directory</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="advances">Advances</TabsTrigger>
          <TabsTrigger value="wage-sheet">Wage Sheet</TabsTrigger>
          <TabsTrigger value="allocation">Site Allocation</TabsTrigger>
        </TabsList>

        {/* ========== DIRECTORY TAB ========== */}
        <TabsContent value="directory" className="mt-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search labour..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={tradeFilter} onValueChange={setTradeFilter}>
              <SelectTrigger className="w-[150px]"><SelectValue placeholder="Trade" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Trades</SelectItem>
                {trades.filter((t) => t !== 'other').map((t) => <SelectItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>)}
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

          {displayMode === 'card' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((l) => (
              <Card key={l.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => handleViewDetail(l.id)}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <Link href={`/labour/${l.id}`} className="font-semibold text-base hover:underline hover:text-primary" onClick={(e) => e.stopPropagation()}>{l.firstName} {l.lastName}</Link>
                      <p className="text-xs font-mono text-muted-foreground">{l.id}</p>
                    </div>
                    <Badge variant={l.status === 'active' ? 'default' : 'secondary'} className={`text-xs ${l.status === 'active' ? 'bg-emerald-600' : ''}`}>
                      {l.status}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2 mb-3">
                    <Badge className={tradeColors[l.trade]} variant="outline">{l.trade}</Badge>
                  </div>

                  <div className="space-y-2 text-sm mb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Daily Wage</span>
                      <span className="font-medium">{'\u20B9'}{l.dailyWage.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Project</span>
                      <span className="font-medium">{l.project || 'Unassigned'}</span>
                    </div>
                    {l.contractor && (
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Contractor</span>
                        <span className="font-medium">{l.contractor}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t flex gap-2" onClick={(e) => e.stopPropagation()}>
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => handleViewDetail(l.id)}>
                      <Eye className="w-3.5 h-3.5 mr-1" />View
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => handleEdit(l.id)}>
                      <Edit className="w-3.5 h-3.5 mr-1" />Edit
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
                      <TableHead className="text-xs font-medium">Name</TableHead>
                      <TableHead className="text-xs font-medium">ID</TableHead>
                      <TableHead className="text-xs font-medium">Trade</TableHead>
                      <TableHead className="text-xs font-medium text-right">Daily Wage</TableHead>
                      <TableHead className="text-xs font-medium">Project</TableHead>
                      <TableHead className="text-xs font-medium">Status</TableHead>
                      <TableHead className="text-xs font-medium w-24">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((l) => (
                      <TableRow key={l.id} className="cursor-pointer hover:bg-muted/30" onClick={() => handleViewDetail(l.id)}>
                        <TableCell className="font-medium text-sm">{l.firstName} {l.lastName}</TableCell>
                        <TableCell className="text-sm font-mono">{l.id}</TableCell>
                        <TableCell><Badge className={tradeColors[l.trade]} variant="outline">{l.trade}</Badge></TableCell>
                        <TableCell className="text-sm text-right">{'\u20B9'}{l.dailyWage.toLocaleString()}</TableCell>
                        <TableCell className="text-sm">{l.project || 'Unassigned'}</TableCell>
                        <TableCell><Badge variant={l.status === 'active' ? 'default' : 'secondary'} className={`text-xs ${l.status === 'active' ? 'bg-emerald-600' : ''}`}>{l.status}</Badge></TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleViewDetail(l.id)}><Eye className="w-3.5 h-3.5" /></Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(l.id)}><Edit className="w-3.5 h-3.5" /></Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>
        {/* ========== ATTENDANCE TAB ========== */}
        <TabsContent value="attendance" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Calendar className="w-4 h-4" />Attendance Calendar
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={prevMonth}>&lt;</Button>
                  <span className="text-sm font-medium min-w-[140px] text-center">{monthName}</span>
                  <Button variant="outline" size="sm" onClick={nextMonth}>&gt;</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Day headers */}
              <div className="grid grid-cols-7 gap-1 mb-1">
                {daysOfWeek.map((d) => (
                  <div key={d} className="text-center text-xs font-medium text-muted-foreground py-2">{d}</div>
                ))}
              </div>
              {/* Calendar grid */}
              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((day, idx) => {
                  if (day === null) {
                    return <div key={`empty-${idx}`} className="min-h-[80px] rounded-md bg-muted/20" />;
                  }
                  const summary = getDayAttendanceSummary(day);
                  const isToday = day === new Date().getDate() && currentMonth === new Date().getMonth() && currentYear === new Date().getFullYear();
                  return (
                    <button
                      key={day}
                      onClick={() => handleDayClick(day)}
                      className={`min-h-[80px] rounded-md border p-2 text-left hover:bg-muted/50 transition-colors cursor-pointer ${isToday ? 'border-primary ring-1 ring-primary/30' : 'border-border'}`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className={`text-xs font-semibold ${isToday ? 'text-primary' : ''}`}>{day}</span>
                        {isToday && <span className="text-[9px] font-medium text-primary bg-primary/10 px-1.5 py-0.5 rounded">Today</span>}
                      </div>
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          <span className="text-[10px] text-muted-foreground">{summary.present} present</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                          <span className="text-[10px] text-muted-foreground">{summary.absent} absent</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-6 mt-4 pt-4 border-t">
                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-emerald-500" /><span className="text-xs text-muted-foreground">Present</span></div>
                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-rose-500" /><span className="text-xs text-muted-foreground">Absent</span></div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Calendar className="w-3 h-3" />Click a day to mark attendance</div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ========== ADVANCES TAB ========== */}
        <TabsContent value="advances" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Labour Advances</CardTitle>
                <Button size="sm" onClick={() => {
                  setAdvanceForm({ labourId: '', amount: '', date: '', deductionStart: '', monthlyDeduction: '', notes: '' });
                  setShowAdvanceForm(true);
                }}>
                  <Plus className="w-3.5 h-3.5 mr-1" />New Advance
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="text-xs font-medium">Labour</TableHead>
                    <TableHead className="text-xs font-medium text-right">Amount</TableHead>
                    <TableHead className="text-xs font-medium">Date</TableHead>
                    <TableHead className="text-xs font-medium">Deduction Start</TableHead>
                    <TableHead className="text-xs font-medium text-right">Monthly Ded.</TableHead>
                    <TableHead className="text-xs font-medium text-right">Remaining</TableHead>
                    <TableHead className="text-xs font-medium">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {advances.map((a) => (
                    <TableRow key={a.id} className="hover:bg-muted/30">
                      <TableCell className="font-medium text-sm">{a.name}</TableCell>
                      <TableCell className="text-right text-sm">{'\u20B9'}{a.amount.toLocaleString()}</TableCell>
                      <TableCell className="text-sm">{a.date}</TableCell>
                      <TableCell className="text-sm">{a.deductionStart}</TableCell>
                      <TableCell className="text-right text-sm">{'\u20B9'}{a.monthlyDeduction.toLocaleString()}</TableCell>
                      <TableCell className="text-right text-sm font-medium">{'\u20B9'}{a.remaining.toLocaleString()}</TableCell>
                      <TableCell><Badge variant={a.status === 'completed' ? 'default' : 'secondary'} className="text-xs">{a.status}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ========== WAGE SHEET TAB ========== */}
        <TabsContent value="wage-sheet" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Weekly Wage Sheet</CardTitle>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm"><Download className="w-3.5 h-3.5 mr-1" />PDF</Button>
                  <Button variant="outline" size="sm"><Download className="w-3.5 h-3.5 mr-1" />Excel</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="text-xs font-medium">Labour</TableHead>
                    <TableHead className="text-xs font-medium">Trade</TableHead>
                    <TableHead className="text-xs font-medium text-right">Days</TableHead>
                    <TableHead className="text-xs font-medium text-right">OT Hrs</TableHead>
                    <TableHead className="text-xs font-medium text-right">Basic</TableHead>
                    <TableHead className="text-xs font-medium text-right">OT Amt</TableHead>
                    <TableHead className="text-xs font-medium text-right">Advance Ded.</TableHead>
                    <TableHead className="text-xs font-medium text-right">Net Pay</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {wageSheetData.map((w) => (
                    <TableRow key={w.id} className="hover:bg-muted/30">
                      <TableCell className="font-medium text-sm">{w.firstName} {w.lastName}</TableCell>
                      <TableCell><Badge className={tradeColors[w.trade]} variant="outline">{w.trade}</Badge></TableCell>
                      <TableCell className="text-right text-sm">{w.days}</TableCell>
                      <TableCell className="text-right text-sm">{w.otHrs}</TableCell>
                      <TableCell className="text-right text-sm">{'\u20B9'}{w.basic.toLocaleString()}</TableCell>
                      <TableCell className="text-right text-sm text-amber-600">{'\u20B9'}{w.otAmt.toLocaleString()}</TableCell>
                      <TableCell className="text-right text-sm text-rose-600">{'\u20B9'}{w.advanceDed.toLocaleString()}</TableCell>
                      <TableCell className="text-right text-sm font-bold">{'\u20B9'}{w.net.toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="bg-muted/50 font-bold">
                    <TableCell colSpan={2} className="text-sm">Total</TableCell>
                    <TableCell className="text-right text-sm">{wageTotals.days}</TableCell>
                    <TableCell className="text-right text-sm">{wageTotals.otHrs}</TableCell>
                    <TableCell className="text-right text-sm">{'\u20B9'}{wageTotals.basic.toLocaleString()}</TableCell>
                    <TableCell className="text-right text-sm text-amber-600">{'\u20B9'}{wageTotals.otAmt.toLocaleString()}</TableCell>
                    <TableCell className="text-right text-sm text-rose-600">{'\u20B9'}{wageTotals.advanceDed.toLocaleString()}</TableCell>
                    <TableCell className="text-right text-sm">{'\u20B9'}{wageTotals.net.toLocaleString()}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ========== SITE ALLOCATION TAB ========== */}
        <TabsContent value="allocation" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Site Allocations</CardTitle>
                <div className="flex items-center gap-3">
                  <Select value={projectFilter} onValueChange={setProjectFilter}>
                    <SelectTrigger className="w-[180px]"><SelectValue placeholder="Project" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Projects</SelectItem>
                      {uniqueProjects.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Button size="sm"><ArrowRightLeft className="w-3.5 h-3.5 mr-1" />Transfer</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="text-xs font-medium">Labour</TableHead>
                    <TableHead className="text-xs font-medium">Trade</TableHead>
                    <TableHead className="text-xs font-medium">Project</TableHead>
                    <TableHead className="text-xs font-medium">Contractor</TableHead>
                    <TableHead className="text-xs font-medium">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allocationData
                    .filter((l) => projectFilter === 'all' || l.project === projectFilter)
                    .map((l) => (
                    <TableRow key={l.id} className="hover:bg-muted/30">
                      <TableCell className="font-medium text-sm">{l.firstName} {l.lastName}</TableCell>
                      <TableCell><Badge className={tradeColors[l.trade]} variant="outline">{l.trade}</Badge></TableCell>
                      <TableCell className="text-sm">{l.project}</TableCell>
                      <TableCell className="text-sm">{l.contractor || 'Direct'}</TableCell>
                      <TableCell><Badge variant="default" className="text-xs bg-emerald-600">Active</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
