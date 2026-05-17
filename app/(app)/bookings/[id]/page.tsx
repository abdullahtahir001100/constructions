'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageLoader } from '@/components/ui/page-loader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, IndianRupee, MapPin, User, Calendar, CreditCard, FileText, Phone, Mail, Chrome as Home, Printer, Download, LayoutGrid, List, CircleCheck as CheckCircle2, Clock, TriangleAlert as AlertTriangle } from 'lucide-react';
import { mockPlots, mockInvoices, mockTransactions, mockVouchers, mockAccounts, mockProjects } from '@/lib/mock-data';

// ---------- Types ----------

interface BookingTransaction {
  id: string;
  date: string;
  particular: string;
  debit: number;
  credit: number;
  balance: number;
  accountCode: string;
  accountName: string;
  personName: string;
  personId: string;
}

interface VoucherLink {
  id: string;
  type: string;
  date: string;
  amount: number;
  status: string;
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

// ---------- Helpers ----------

function generateBuyerId(name: string): string {
  const seed = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return `BUY-${String(seed % 1000).padStart(3, '0')}`;
}

function generateCnic(name: string): string {
  const seed = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return `${String(seed % 100).padStart(2, '0')}-${String((seed * 7) % 100000000).padStart(8, '0')}-${String(seed % 10)}`;
}

function generatePhone(name: string): string {
  const seed = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return `+91 ${String(90000 + (seed % 9999))} ${String(10000 + ((seed * 3) % 89999))}`;
}

function generateEmail(name: string): string {
  const parts = name.toLowerCase().split(' ');
  return `${parts[0]}.${parts[parts.length - 1]}@email.com`;
}

function generateAddress(name: string, project: string): string {
  const areas: Record<string, string[]> = {
    'Sunrise Towers': ['45, Sector 14, Gurgaon', '12, DLF Phase 2, Gurgaon'],
    'Green Valley Phase 2': ['88, Whitefield Main Road, Bangalore', '22, ITPL Area, Bangalore'],
    'Metro Heights': ['56, Andheri West, Mumbai', '33, Lokhandwala, Mumbai'],
    'Lake View Residency': ['78, Hinjewadi Phase 2, Pune', '15, Wakad, Pune'],
    'Royal Enclave': ['91, Vaishali, Ghaziabad', '44, Indirapuram, Ghaziabad'],
  };
  const seed = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const opts = areas[project] || ['123, Main Street, City'];
  return opts[seed % opts.length];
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

function generateBookingId(plotId: string): string {
  return `BK-${String(parseInt(plotId, 10)).padStart(3, '0')}`;
}

// ---------- Build Booking ----------

function findBookingById(id: string) {
  const bookedPlots = mockPlots.filter((p) => p.status === 'sold' || p.status === 'reserved');
  for (const plot of bookedPlots) {
    const bookingId = generateBookingId(plot.id);
    if (bookingId === id) {
      const matchingInvoice = mockInvoices.find((inv) => inv.client === plot.bookedBy);
      const paidAmount = matchingInvoice?.paidAmount ?? Math.round(plot.price * 0.3);
      return {
        id: bookingId,
        plotId: plot.id,
        plotNumber: plot.number,
        projectId: plot.projectId,
        project: plot.project,
        buyerName: plot.bookedBy,
        buyerId: generateBuyerId(plot.bookedBy),
        bookingDate: plot.bookingDate,
        amount: plot.price,
        paidAmount,
        outstanding: plot.price - paidAmount,
        status: generateBookingStatus(plot),
        paymentMode: generatePaymentMode(plot.id),
        area: plot.area,
        rate: plot.rate,
        facing: plot.facing,
        dimensions: plot.dimensions,
        cnic: generateCnic(plot.bookedBy),
        phone: generatePhone(plot.bookedBy),
        email: generateEmail(plot.bookedBy),
        address: generateAddress(plot.bookedBy, plot.project),
      };
    }
  }
  return null;
}

function generateTransactions(booking: ReturnType<typeof findBookingById>): BookingTransaction[] {
  if (!booking) return [];
  const txs: BookingTransaction[] = [];
  let balance = 0;
  let txId = 1;

  // Booking advance
  const advancePct = 0.2;
  const advanceAmount = Math.round(booking.amount * advancePct);
  balance += advanceAmount;
  txs.push({
    id: `BKT-${String(txId++).padStart(3, '0')}`,
    date: booking.bookingDate,
    particular: 'Booking Advance Received',
    debit: 0,
    credit: advanceAmount,
    balance,
    accountCode: '1100',
    accountName: 'Bank - SBI',
    personName: booking.buyerName,
    personId: booking.buyerId,
  });

  // Agreement signing payment
  const agreementPct = 0.3;
  const agreementAmount = Math.round(booking.amount * agreementPct);
  const agreementDate = new Date(booking.bookingDate);
  agreementDate.setMonth(agreementDate.getMonth() + 1);
  balance += agreementAmount;
  txs.push({
    id: `BKT-${String(txId++).padStart(3, '0')}`,
    date: agreementDate.toISOString().split('T')[0],
    particular: 'Agreement Signing Payment',
    debit: 0,
    credit: agreementAmount,
    balance,
    accountCode: '1100',
    accountName: 'Bank - SBI',
    personName: booking.buyerName,
    personId: booking.buyerId,
  });

  // Installments
  const installmentCount = 6;
  const remainingPayment = booking.paidAmount - advanceAmount - agreementAmount;
  const installmentAmount = Math.round(Math.max(0, remainingPayment) / installmentCount);
  for (let i = 0; i < installmentCount; i++) {
    const instDate = new Date(booking.bookingDate);
    instDate.setMonth(instDate.getMonth() + 2 + i);
    balance += installmentAmount;
    txs.push({
      id: `BKT-${String(txId++).padStart(3, '0')}`,
      date: instDate.toISOString().split('T')[0],
      particular: `Installment ${i + 1} Received`,
      debit: 0,
      credit: installmentAmount,
      balance,
      accountCode: '1100',
      accountName: 'Bank - SBI',
      personName: booking.buyerName,
      personId: booking.buyerId,
    });
  }

  // Debit entries for the same amounts
  balance -= advanceAmount;
  txs.push({
    id: `BKT-${String(txId++).padStart(3, '0')}`,
    date: booking.bookingDate,
    particular: 'Plot Sales - Advance',
    debit: advanceAmount,
    credit: 0,
    balance,
    accountCode: '3000',
    accountName: 'Plot Sales',
    personName: booking.buyerName,
    personId: booking.buyerId,
  });

  return txs;
}

function generateVoucherLinks(booking: ReturnType<typeof findBookingById>): VoucherLink[] {
  if (!booking) return [];
  // Find vouchers that reference this buyer or project
  return mockVouchers
    .filter((v) => v.payee === booking.buyerName || (v.project === booking.project && v.type === 'receipt'))
    .slice(0, 4)
    .map((v) => ({
      id: v.id,
      type: v.type,
      date: v.date,
      amount: v.amount,
      status: v.status,
    }));
}

// ---------- Component ----------

export default function BookingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [initialLoading, setInitialLoading] = useState(true);
  const [displayMode, setDisplayMode] = useState<'card' | 'table'>('table');

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const id = params.id as string;
  const booking = useMemo(() => findBookingById(id), [id]);
  const transactions = useMemo(() => generateTransactions(booking), [booking]);
  const voucherLinks = useMemo(() => generateVoucherLinks(booking), [booking]);

  if (!booking) {
    return (
      <div className="max-w-full animate-fade-in space-y-6">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push('/bookings')}>
            <ArrowLeft className="w-4 h-4 mr-2" />Back to Bookings
          </Button>
        </div>
        <Card>
          <CardContent className="p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">Booking Not Found</h2>
                <p className="text-muted-foreground mt-1">No booking found with ID: {id}</p>
              </div>
              <Button variant="outline" onClick={() => router.push('/bookings')}>
                Return to Bookings
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const initials = booking.buyerName.split(' ').map((n) => n[0]).join('');

  return (
    <div className="max-w-full animate-fade-in space-y-6">
      {initialLoading && <PageLoader />}

      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/dashboard" className="hover:text-primary hover:underline">Home</Link>
        <span>/</span>
        <Link href="/bookings" className="hover:text-primary hover:underline">Bookings</Link>
        <span>/</span>
        <span className="text-foreground font-medium">{booking.id}</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push('/bookings')}>
            <ArrowLeft className="w-4 h-4 mr-2" />Back
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">{booking.id}</h1>
              <Badge className={statusColors[booking.status]} variant="outline">
                {booking.status.replace('-', ' ')}
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm">
              Plot {booking.plotNumber} &middot; {booking.project}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Printer className="w-4 h-4 mr-2" />Print
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />PDF
          </Button>
          <Button variant="outline" size="sm">
            <FileText className="w-4 h-4 mr-2" />CSV
          </Button>
        </div>
      </div>

      {/* Buyer Information */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <User className="w-4 h-4 text-primary" />
            Buyer Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-start gap-6">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="text-xl bg-primary/10 text-primary font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground">Full Name</span>
                <Link
                  href={`/buyers/${booking.buyerId}`}
                  className="text-sm font-medium hover:text-primary hover:underline"
                >
                  {booking.buyerName}
                </Link>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground">CNIC / Citizen ID</span>
                <span className="text-sm font-medium font-mono">{booking.cnic}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground flex items-center gap-1"><Phone className="w-3 h-3" /> Phone</span>
                <span className="text-sm font-medium">{booking.phone}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground flex items-center gap-1"><Mail className="w-3 h-3" /> Email</span>
                <span className="text-sm font-medium">{booking.email}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b md:col-span-2">
                <span className="text-sm text-muted-foreground flex items-center gap-1"><Home className="w-3 h-3" /> Address</span>
                <span className="text-sm font-medium">{booking.address}</span>
              </div>
            </div>
          </div>
          <Separator className="my-4" />
          <div>
            <p className="text-xs text-muted-foreground mb-2">Documents</p>
            <div className="flex flex-wrap gap-2">
              {['Agreement', 'ID Proof', 'Address Proof'].map((doc) => (
                <Badge key={doc} variant="outline" className="text-xs">
                  <FileText className="w-3 h-3 mr-1" />
                  {doc}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Plot Details */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary" />
            Plot Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-muted-foreground">Plot Number</span>
              <Link href={`/plots/${booking.plotId}`} className="text-sm font-medium hover:text-primary hover:underline">
                {booking.plotNumber}
              </Link>
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-muted-foreground">Project</span>
              <Link href={`/projects/${booking.projectId}`} className="text-sm font-medium hover:text-primary hover:underline">
                {booking.project}
              </Link>
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-muted-foreground">Area</span>
              <span className="text-sm font-medium">{booking.area.toLocaleString('en-IN')} sq ft</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-muted-foreground">Rate</span>
              <span className="text-sm font-medium flex items-center gap-1">
                <IndianRupee className="w-3 h-3" />{booking.rate.toLocaleString('en-IN')}/sq ft
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-muted-foreground">Total Price</span>
              <span className="text-sm font-bold">{'\u20B9'}{booking.amount.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-muted-foreground">Facing</span>
              <span className="text-sm font-medium">{booking.facing}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b md:col-span-2">
              <span className="text-sm text-muted-foreground">Dimensions</span>
              <span className="text-sm font-medium">{booking.dimensions}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Summary */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-primary" />
            Payment Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950/30">
              <p className="text-xs text-muted-foreground">Total Agreement Value</p>
              <p className="text-xl font-bold text-blue-600">{'\u20B9'}{booking.amount.toLocaleString('en-IN')}</p>
            </div>
            <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
              <p className="text-xs text-muted-foreground">Booking Amount</p>
              <p className="text-xl font-bold text-emerald-600">{'\u20B9'}{Math.round(booking.amount * 0.2).toLocaleString('en-IN')}</p>
            </div>
            <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
              <p className="text-xs text-muted-foreground">Received</p>
              <p className="text-xl font-bold text-emerald-600">{'\u20B9'}{booking.paidAmount.toLocaleString('en-IN')}</p>
            </div>
            <div className="p-4 rounded-lg bg-rose-50 dark:bg-rose-950/30">
              <p className="text-xs text-muted-foreground">Outstanding</p>
              <p className="text-xl font-bold text-rose-600">{'\u20B9'}{booking.outstanding.toLocaleString('en-IN')}</p>
            </div>
          </div>
          <div className="mt-3">
            <Badge className={paymentModeColors[booking.paymentMode]} variant="outline">
              <CreditCard className="w-3 h-3 mr-1" />
              {booking.paymentMode}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Transaction History */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-primary" />
              Transaction History
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">{transactions.length} entries</Badge>
              <div className="flex items-center border rounded-lg">
                <Button
                  variant={displayMode === 'card' ? 'secondary' : 'ghost'}
                  size="icon"
                  className="h-7 w-7 rounded-r-none"
                  onClick={() => setDisplayMode('card')}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </Button>
                <Button
                  variant={displayMode === 'table' ? 'secondary' : 'ghost'}
                  size="icon"
                  className="h-7 w-7 rounded-l-none"
                  onClick={() => setDisplayMode('table')}
                >
                  <List className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {displayMode === 'table' ? (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs font-medium">Date</TableHead>
                  <TableHead className="text-xs font-medium">Particular</TableHead>
                  <TableHead className="text-xs font-medium">Account</TableHead>
                  <TableHead className="text-xs font-medium">Person</TableHead>
                  <TableHead className="text-xs font-medium text-right">Debit</TableHead>
                  <TableHead className="text-xs font-medium text-right">Credit</TableHead>
                  <TableHead className="text-xs font-medium text-right">Balance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((tx) => (
                  <TableRow key={tx.id} className="hover:bg-muted/30">
                    <TableCell className="text-sm">{tx.date}</TableCell>
                    <TableCell className="text-sm font-medium">
                      <Link href={`/transactions/${tx.id}`} className="hover:text-primary hover:underline">
                        {tx.particular}
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm">
                      <Link href={`/ledgers/${tx.accountCode}`} className="hover:text-primary hover:underline">
                        {tx.accountName}
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm">
                      <Link href={`/buyers/${tx.personId}`} className="hover:text-primary hover:underline">
                        {tx.personName}
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm text-right font-medium text-rose-600">
                      {tx.debit ? '\u20B9' + tx.debit.toLocaleString('en-IN') : '-'}
                    </TableCell>
                    <TableCell className="text-sm text-right font-medium text-emerald-600">
                      {tx.credit ? '\u20B9' + tx.credit.toLocaleString('en-IN') : '-'}
                    </TableCell>
                    <TableCell className="text-sm text-right font-medium">
                      {'\u20B9'}{tx.balance.toLocaleString('en-IN')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {transactions.map((tx) => (
                <Card key={tx.id} className="border hover:shadow-sm transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <Link href={`/transactions/${tx.id}`} className="text-sm font-medium hover:text-primary hover:underline">
                          {tx.particular}
                        </Link>
                        <p className="text-xs text-muted-foreground mt-0.5">{tx.date}</p>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {tx.debit ? 'Debit' : 'Credit'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                      <span>Account:</span>
                      <Link href={`/ledgers/${tx.accountCode}`} className="font-medium hover:text-primary hover:underline">
                        {tx.accountName}
                      </Link>
                    </div>
                    <div className="flex items-center justify-between">
                      <Link href={`/buyers/${tx.personId}`} className="text-xs text-muted-foreground hover:text-primary hover:underline">
                        {tx.personName}
                      </Link>
                      <div className="text-right">
                        <p className={`text-sm font-bold ${tx.debit ? 'text-rose-600' : 'text-emerald-600'}`}>
                          {tx.debit ? '-' : '+'}{'\u20B9'}{(tx.debit || tx.credit).toLocaleString('en-IN')}
                        </p>
                        <p className="text-xs text-muted-foreground">Bal: {'\u20B9'}{tx.balance.toLocaleString('en-IN')}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Ledger View */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            Ledger View
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Credit Entries */}
            <div>
              <h4 className="text-sm font-semibold mb-3 text-emerald-600 flex items-center gap-1">
                <ArrowLeft className="w-3.5 h-3.5" /> Credit Entries
              </h4>
              <div className="space-y-2">
                {transactions.filter((t) => t.credit > 0).map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30">
                    <div>
                      <Link href={`/transactions/${tx.id}`} className="text-sm font-medium hover:text-primary hover:underline">
                        {tx.particular}
                      </Link>
                      <p className="text-xs text-muted-foreground">{tx.date}</p>
                      <Link href={`/ledgers/${tx.accountCode}`} className="text-xs text-muted-foreground hover:text-primary hover:underline">
                        {tx.accountName}
                      </Link>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-emerald-600">{'\u20B9'}{tx.credit.toLocaleString('en-IN')}</p>
                      <p className="text-xs text-muted-foreground">Bal: {'\u20B9'}{tx.balance.toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {/* Debit Entries */}
            <div>
              <h4 className="text-sm font-semibold mb-3 text-rose-600 flex items-center gap-1">
                <ArrowLeft className="w-3.5 h-3.5 rotate-180" /> Debit Entries
              </h4>
              <div className="space-y-2">
                {transactions.filter((t) => t.debit > 0).map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30">
                    <div>
                      <Link href={`/transactions/${tx.id}`} className="text-sm font-medium hover:text-primary hover:underline">
                        {tx.particular}
                      </Link>
                      <p className="text-xs text-muted-foreground">{tx.date}</p>
                      <Link href={`/ledgers/${tx.accountCode}`} className="text-xs text-muted-foreground hover:text-primary hover:underline">
                        {tx.accountName}
                      </Link>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-rose-600">{'\u20B9'}{tx.debit.toLocaleString('en-IN')}</p>
                      <p className="text-xs text-muted-foreground">Bal: {'\u20B9'}{tx.balance.toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Voucher History */}
      {voucherLinks.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              Linked Vouchers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs font-medium">Voucher ID</TableHead>
                  <TableHead className="text-xs font-medium">Type</TableHead>
                  <TableHead className="text-xs font-medium">Date</TableHead>
                  <TableHead className="text-xs font-medium text-right">Amount</TableHead>
                  <TableHead className="text-xs font-medium">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {voucherLinks.map((v) => (
                  <TableRow key={v.id} className="hover:bg-muted/30">
                    <TableCell className="text-sm font-medium">
                      <Link href={`/vouchers/${v.id}`} className="hover:text-primary hover:underline font-mono">
                        {v.id}
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm capitalize">{v.type}</TableCell>
                    <TableCell className="text-sm">{v.date}</TableCell>
                    <TableCell className="text-sm text-right font-medium">{'\u20B9'}{v.amount.toLocaleString('en-IN')}</TableCell>
                    <TableCell>
                      <Badge
                        className={v.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}
                        variant="outline"
                      >
                        {v.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
