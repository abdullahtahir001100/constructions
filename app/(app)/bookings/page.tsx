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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import {
  Bookmark,
  Search,
  IndianRupee,
  Plus,
  LayoutGrid,
  List,
  Calendar,
  User,
  MapPin,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  ArrowLeft,
} from 'lucide-react';
import { mockPlots, mockInvoices, mockProjects } from '@/lib/mock-data';

// ---------- Types ----------

interface Booking {
  id: string;
  plotId: string;
  plotNumber: string;
  projectId: string;
  project: string;
  buyerName: string;
  buyerId: string;
  bookingDate: string;
  amount: number;
  paidAmount: number;
  status: string;
  paymentMode: string;
  area: number;
  rate: number;
  facing: string;
  dimensions: string;
}

// ---------- Color Maps ----------

const statusColors: Record<string, string> = {
  booked: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400',
  'agreement-signed': 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  registered: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/30 dark:text-purple-400',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400',
};

const paymentModeColors: Record<string, string> = {
  Cash: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  'Bank Transfer': 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400',
  Cheque: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  'Online/UPI': 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/30 dark:text-violet-400',
};

function generateBuyerId(name: string): string {
  const seed = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return `BUY-${String(seed % 1000).padStart(3, '0')}`;
}

function generatePaymentMode(id: string): string {
  const modes = ['Cash', 'Bank Transfer', 'Cheque', 'Online/UPI'];
  const idx = parseInt(id, 10) % modes.length;
  return modes[idx];
}

function generateBookingStatus(plot: typeof mockPlots[0]): string {
  if (plot.status === 'sold') return 'agreement-signed';
  if (plot.status === 'reserved') return 'booked';
  return 'booked';
}

// ---------- Zod Schema ----------

const bookingSchema = z.object({
  buyerName: z.string().min(1, 'Buyer name is required'),
  phone: z.string().optional(),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  plotId: z.string().min(1, 'Plot is required'),
  bookingAmount: z.coerce.number().min(0, 'Booking amount must be >= 0').optional(),
  paymentMode: z.enum(['Cash', 'Bank Transfer', 'Cheque', 'Online/UPI']),
});

type BookingFormData = z.infer<typeof bookingSchema>;

// ---------- Build Bookings from Mock Data ----------

function buildBookings(): Booking[] {
  const bookedPlots = mockPlots.filter((p) => p.status === 'sold' || p.status === 'reserved');
  return bookedPlots.map((plot) => {
    const matchingInvoice = mockInvoices.find((inv) => inv.client === plot.bookedBy);
    const paidAmount = matchingInvoice?.paidAmount ?? Math.round(plot.price * 0.3);
    return {
      id: `BK-${String(parseInt(plot.id, 10)).padStart(3, '0')}`,
      plotId: plot.id,
      plotNumber: plot.number,
      projectId: plot.projectId,
      project: plot.project,
      buyerName: plot.bookedBy,
      buyerId: generateBuyerId(plot.bookedBy),
      bookingDate: plot.bookingDate,
      amount: plot.price,
      paidAmount,
      status: generateBookingStatus(plot),
      paymentMode: generatePaymentMode(plot.id),
      area: plot.area,
      rate: plot.rate,
      facing: plot.facing,
      dimensions: plot.dimensions,
    };
  });
}

// ---------- Component ----------

export default function BookingsPage() {
  const [initialLoading, setInitialLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [displayMode, setDisplayMode] = useState<'card' | 'table'>('card');
  const [viewMode, setViewMode] = useState<'list' | 'add'>('list');

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      buyerName: '',
      phone: '',
      email: '',
      plotId: '',
      bookingAmount: 0,
      paymentMode: 'Cash',
    },
  });

  const availablePlots = mockPlots.filter((p) => p.status === 'available');

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const bookings = useMemo(() => buildBookings(), []);

  const filtered = bookings.filter((b) => {
    const matchSearch =
      b.buyerName.toLowerCase().includes(search.toLowerCase()) ||
      b.project.toLowerCase().includes(search.toLowerCase()) ||
      b.plotNumber.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || b.status === statusFilter;
    const matchProject = projectFilter === 'all' || b.project === projectFilter;
    return matchSearch && matchStatus && matchProject;
  });

  const totalBookings = bookings.length;
  const totalValue = bookings.reduce((s, b) => s + b.amount, 0);
  const paymentsReceived = bookings.reduce((s, b) => s + b.paidAmount, 0);
  const outstanding = totalValue - paymentsReceived;

  const uniqueProjects = Array.from(new Set(bookings.map((b) => b.project)));

  // ==================== RENDER: ADD ====================
  if (viewMode === 'add') {
    const onSubmit = (data: BookingFormData) => {
      setViewMode('list');
    };

    return (
      <div className="space-y-6 max-w-full">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => setViewMode('list')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Add Booking</h1>
            <p className="text-muted-foreground">Register a new plot booking</p>
          </div>
        </div>

        <Card>
          <CardHeader><CardTitle className="text-base">Booking Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Buyer Name</Label>
                <Input placeholder="Enter buyer name" {...register('buyerName')} />
                {errors.buyerName && <p className="text-xs text-destructive">{errors.buyerName.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input placeholder="+91 XXXXX XXXXX" {...register('phone')} />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" placeholder="buyer@email.com" {...register('email')} />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Plot</Label>
                <Select onValueChange={(v) => setValue('plotId', v)}>
                  <SelectTrigger><SelectValue placeholder="Select plot" /></SelectTrigger>
                  <SelectContent>
                    {availablePlots.map((p) => (
                      <SelectItem key={p.id} value={p.id}>{p.number} - {p.project} ({p.dimensions})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.plotId && <p className="text-xs text-destructive">{errors.plotId.message}</p>}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Booking Amount</Label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input type="number" placeholder="0" {...register('bookingAmount')} className="pl-9" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Payment Mode</Label>
                <Select onValueChange={(v) => setValue('paymentMode', v as BookingFormData['paymentMode'])} defaultValue="Cash">
                  <SelectTrigger><SelectValue placeholder="Select payment mode" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cash">Cash</SelectItem>
                    <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                    <SelectItem value="Cheque">Cheque</SelectItem>
                    <SelectItem value="Online/UPI">Online/UPI</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center gap-3 justify-end">
          <Button variant="outline" onClick={() => setViewMode('list')}>Cancel</Button>
          <Button onClick={handleSubmit(onSubmit)}>Create Booking</Button>
        </div>
      </div>
    );
  }

  // ==================== RENDER: LIST ====================
  return (
    <div className="space-y-6 max-w-full">
      {initialLoading && <PageLoader />}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Bookings</h1>
          <p className="text-muted-foreground">Manage plot bookings and agreements</p>
        </div>
        <Button onClick={() => { reset(); setViewMode('add'); }}>
          <Plus className="w-4 h-4 mr-2" />
          Add Booking
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Bookings</p>
                <p className="text-xl font-bold">{totalBookings}</p>
              </div>
              <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/30">
                <Bookmark className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Value</p>
                <p className="text-xl font-bold">{'\u20B9'}{(totalValue / 100000).toFixed(1)}L</p>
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
                <p className="text-xs text-muted-foreground">Payments Received</p>
                <p className="text-xl font-bold text-emerald-600">{'\u20B9'}{(paymentsReceived / 100000).toFixed(1)}L</p>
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
                <p className="text-xs text-muted-foreground">Outstanding</p>
                <p className="text-xl font-bold text-rose-600">{'\u20B9'}{(outstanding / 100000).toFixed(1)}L</p>
              </div>
              <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/30">
                <ArrowUpRight className="w-5 h-5 text-rose-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by buyer, project, plot..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="booked">Booked</SelectItem>
            <SelectItem value="agreement-signed">Agreement Signed</SelectItem>
            <SelectItem value="registered">Registered</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <Select value={projectFilter} onValueChange={setProjectFilter}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Project" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Projects</SelectItem>
            {uniqueProjects.map((p) => (
              <SelectItem key={p} value={p}>{p}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex items-center border rounded-lg">
          <Button
            variant={displayMode === 'card' ? 'secondary' : 'ghost'}
            size="icon"
            className="rounded-r-none"
            onClick={() => setDisplayMode('card')}
          >
            <LayoutGrid className="w-4 h-4" />
          </Button>
          <Button
            variant={displayMode === 'table' ? 'secondary' : 'ghost'}
            size="icon"
            className="rounded-l-none"
            onClick={() => setDisplayMode('table')}
          >
            <List className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Card View */}
      {displayMode === 'card' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((booking) => (
            <Link key={booking.id} href={`/bookings/${booking.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-lg">{booking.plotNumber}</h3>
                      <Link
                        href={`/projects/${booking.projectId}`}
                        className="text-xs text-muted-foreground hover:text-primary hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {booking.project}
                      </Link>
                    </div>
                    <Badge className={statusColors[booking.status]} variant="outline">
                      {booking.status.replace('-', ' ')}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <Link
                      href={`/buyers/${booking.buyerId}`}
                      className="font-medium hover:text-primary hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {booking.buyerName}
                    </Link>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">Area</p>
                      <p className="font-medium">{booking.area.toLocaleString('en-IN')} sq ft</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Facing</p>
                      <p className="font-medium">{booking.facing}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Booking Date</p>
                      <p className="font-medium flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {booking.bookingDate}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Payment Mode</p>
                      <Badge className={paymentModeColors[booking.paymentMode]} variant="outline">
                        {booking.paymentMode}
                      </Badge>
                    </div>
                  </div>

                  <Separator className="my-2" />

                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">Total Amount</p>
                      <p className="text-lg font-bold">{'\u20B9'}{booking.amount.toLocaleString('en-IN')}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Paid</p>
                      <p className="text-sm font-semibold text-emerald-600">
                        {'\u20B9'}{booking.paidAmount.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs font-medium">Plot</TableHead>
                  <TableHead className="text-xs font-medium">Buyer</TableHead>
                  <TableHead className="text-xs font-medium">Project</TableHead>
                  <TableHead className="text-xs font-medium">Date</TableHead>
                  <TableHead className="text-xs font-medium text-right">Amount</TableHead>
                  <TableHead className="text-xs font-medium text-right">Paid</TableHead>
                  <TableHead className="text-xs font-medium">Status</TableHead>
                  <TableHead className="text-xs font-medium">Payment</TableHead>
                  <TableHead className="text-xs font-medium w-16">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((booking) => (
                  <TableRow
                    key={booking.id}
                    className="cursor-pointer hover:bg-muted/30"
                    onClick={() => window.location.href = `/bookings/${booking.id}`}
                  >
                    <TableCell className="font-medium text-sm">{booking.plotNumber}</TableCell>
                    <TableCell className="text-sm">
                      <Link
                        href={`/buyers/${booking.buyerId}`}
                        className="font-medium hover:text-primary hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {booking.buyerName}
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm">
                      <Link
                        href={`/projects/${booking.projectId}`}
                        className="hover:text-primary hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {booking.project}
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm">{booking.bookingDate}</TableCell>
                    <TableCell className="text-sm text-right font-medium">{'\u20B9'}{booking.amount.toLocaleString('en-IN')}</TableCell>
                    <TableCell className="text-sm text-right font-medium text-emerald-600">{'\u20B9'}{booking.paidAmount.toLocaleString('en-IN')}</TableCell>
                    <TableCell>
                      <Badge className={statusColors[booking.status]} variant="outline">
                        {booking.status.replace('-', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={paymentModeColors[booking.paymentMode]} variant="outline">
                        {booking.paymentMode}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Link href={`/bookings/${booking.id}`}>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => e.stopPropagation()}>
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Empty state */}
      {filtered.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Bookmark className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-40" />
            <p className="text-sm text-muted-foreground">No bookings found matching your filters.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
