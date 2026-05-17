'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageLoader } from '@/components/ui/page-loader';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, Chrome as Home, ChevronRight, Printer, Download, User, Phone, Mail, MapPin, FileText, LayoutGrid, List, IndianRupee, TriangleAlert as AlertTriangle, Calendar } from 'lucide-react';
import { mockPlots, mockInvoices, mockTransactions, mockVouchers, mockAccounts, mockProjects } from '@/lib/mock-data';

// ---------- Helpers ----------

function generateBuyerId(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    const char = name.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return `BUYER-${Math.abs(hash).toString().padStart(3, '0')}`;
}

const getLedgerCode = (name: string) => mockAccounts.find(a => a.name === name)?.code || name;

const getProjectId = (name: string) => mockProjects.find(p => p.name === name)?.id || '';

function generateCnic(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = ((hash << 5) - hash) + name.charCodeAt(i);
    hash |= 0;
  }
  const part2 = String(Math.abs(hash * 7) % 10000000).padStart(7, '0');
  const part3 = String(Math.abs(hash) % 10);
  return `35201-${part2}-${part3}`;
}

function generatePhone(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = ((hash << 5) - hash) + name.charCodeAt(i);
    hash |= 0;
  }
  return `+91 ${String(90000 + (Math.abs(hash) % 9999))} ${String(10000 + ((Math.abs(hash) * 3) % 89999))}`;
}

function generateEmail(name: string): string {
  const parts = name.toLowerCase().split(' ');
  return `${parts[0]}.${parts[parts.length - 1]}@email.com`;
}

function generateAddress(name: string): string {
  const areas = [
    '45, Sector 14, Gurgaon',
    '12, DLF Phase 2, Gurgaon',
    '88, Whitefield Main Road, Bangalore',
    '56, Andheri West, Mumbai',
    '78, Hinjewadi Phase 2, Pune',
    '91, Vaishali, Ghaziabad',
    '33, Lokhandwala, Mumbai',
    '22, ITPL Area, Bangalore',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = ((hash << 5) - hash) + name.charCodeAt(i);
    hash |= 0;
  }
  return areas[Math.abs(hash) % areas.length];
}

function formatCurrency(amount: number): string {
  if (amount >= 10000000) return `\u20B9${(amount / 10000000).toFixed(2)}Cr`;
  if (amount >= 100000) return `\u20B9${(amount / 100000).toFixed(1)}L`;
  return `\u20B9${amount.toLocaleString('en-IN')}`;
}

// ---------- Color Maps ----------

const statusColors: Record<string, string> = {
  available: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  sold: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400',
  reserved: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  'under-construction': 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/30 dark:text-orange-400',
  partial: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  overdue: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  pending: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400',
};

// ---------- Payment Milestones ----------

function generatePaymentMilestones(totalAmount: number, paidAmount: number) {
  const bookingAdvance = Math.round(totalAmount * 0.2);
  const agreementSigning = Math.round(totalAmount * 0.15);
  const installmentTotal = totalAmount - bookingAdvance - agreementSigning;
  const installmentCount = 6;
  const installmentAmount = Math.round(installmentTotal / installmentCount);
  let remaining = paidAmount;
  const milestones: { name: string; amount: number; paid: number; dueDate: string; status: string }[] = [];

  const addMilestone = (name: string, amount: number, dueDate: string) => {
    const isPaid = remaining > 0;
    const paidAmt = isPaid ? Math.min(remaining, amount) : 0;
    remaining -= paidAmt;
    milestones.push({
      name,
      amount,
      paid: paidAmt,
      dueDate,
      status: paidAmt >= amount ? 'paid' : paidAmt > 0 ? 'partial' : 'pending',
    });
  };

  addMilestone('Booking Advance', bookingAdvance, '2025-02-15');
  addMilestone('Agreement Signing', agreementSigning, '2025-03-15');
  for (let i = 1; i <= installmentCount; i++) {
    const dueDate = new Date(2025, 3 + i, 15);
    addMilestone(`Installment ${i}`, installmentAmount, dueDate.toISOString().split('T')[0]);
  }

  return milestones;
}

// ---------- Component ----------

export default function BuyerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [initialLoading, setInitialLoading] = useState(true);
  const [plotsDisplayMode, setPlotsDisplayMode] = useState<'card' | 'table'>('card');
  const [txDisplayMode, setTxDisplayMode] = useState<'card' | 'table'>('table');

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const id = params.id as string;

  // Find buyer by matching generated ID against all unique buyer names from mockPlots.bookedBy and mockInvoices.client
  const buyer = useMemo(() => {
    const buyerNames = new Set<string>();
    mockPlots.forEach((p) => {
      if (p.bookedBy) buyerNames.add(p.bookedBy);
    });
    mockInvoices.forEach((inv) => {
      if (inv.client) buyerNames.add(inv.client);
    });

    for (const name of Array.from(buyerNames)) {
      if (generateBuyerId(name) === id) {
        return { name, id: generateBuyerId(name) };
      }
    }
    return null;
  }, [id]);

  // Related data
  const buyerPlots = useMemo(() => {
    if (!buyer) return [];
    return mockPlots.filter((p) => p.bookedBy === buyer.name);
  }, [buyer]);

  const buyerInvoices = useMemo(() => {
    if (!buyer) return [];
    return mockInvoices.filter((inv) => inv.client === buyer.name);
  }, [buyer]);

  const buyerTransactions = useMemo(() => {
    if (!buyer) return [];
    return mockTransactions.filter((t) =>
      t.particular.toLowerCase().includes(buyer.name.toLowerCase().split(' ')[0].toLowerCase())
    );
  }, [buyer]);

  const buyerVouchers = useMemo(() => {
    if (!buyer) return [];
    return mockVouchers.filter((v) => v.payee === buyer.name);
  }, [buyer]);

  const totalPaid = useMemo(() => buyerInvoices.reduce((sum, inv) => sum + inv.paidAmount, 0), [buyerInvoices]);
  const totalAmount = useMemo(() => buyerInvoices.reduce((sum, inv) => sum + inv.amount, 0), [buyerInvoices]);
  const outstanding = totalAmount - totalPaid;

  const paymentMilestones = useMemo(() => {
    if (buyerInvoices.length === 0) return [];
    const firstInvoice = buyerInvoices[0];
    return generatePaymentMilestones(firstInvoice.amount, firstInvoice.paidAmount);
  }, [buyerInvoices]);

  if (!buyer) {
    return (
      <div className="max-w-full animate-fade-in space-y-6">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push('/buyers')}>
            <ArrowLeft className="w-4 h-4 mr-2" />Back to Buyers
          </Button>
        </div>
        <Card>
          <CardContent className="p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">Buyer Not Found</h2>
                <p className="text-muted-foreground mt-1">No buyer found with ID: {id}</p>
              </div>
              <Button variant="outline" onClick={() => router.push('/buyers')}>
                Return to Buyers
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const initials = buyer.name.split(' ').map((n: string) => n[0]).join('');
  const cnic = generateCnic(buyer.name);
  const phone = generatePhone(buyer.name);
  const email = generateEmail(buyer.name);
  const address = generateAddress(buyer.name);

  return (
    <div className="max-w-full animate-fade-in space-y-6">
      {initialLoading && <PageLoader />}

      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/dashboard" className="hover:text-primary hover:underline flex items-center gap-1">
          <Home className="w-3.5 h-3.5" />
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/buyers" className="hover:text-primary hover:underline">Buyers</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-foreground font-medium">{buyer.name}</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 no-print">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push('/buyers')}>
            <ArrowLeft className="w-4 h-4 mr-2" />Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{buyer.name}</h1>
            <p className="text-muted-foreground text-sm">{buyer.id}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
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

      {/* Buyer Profile Section */}
      <div className="print-area">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <User className="w-4 h-4 text-primary" />
              Buyer Profile
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-start gap-6">
              <div className="w-20 h-20 rounded-full bg-primary/10 text-primary flex items-center justify-center text-2xl font-bold shrink-0">
                {initials}
              </div>
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-sm text-muted-foreground">Full Name</span>
                  <span className="text-lg font-semibold">{buyer.name}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-sm text-muted-foreground">CNIC</span>
                  <span className="text-sm font-medium font-mono">{cnic}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-sm text-muted-foreground flex items-center gap-1"><Phone className="w-3 h-3" /> Phone</span>
                  <span className="text-sm font-medium">{phone}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-sm text-muted-foreground flex items-center gap-1"><Mail className="w-3 h-3" /> Email</span>
                  <span className="text-sm font-medium">{email}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b md:col-span-2">
                  <span className="text-sm text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" /> Address</span>
                  <span className="text-sm font-medium">{address}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b md:col-span-2">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400" variant="outline">
                    Active
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Plots Booked</p>
                <p className="text-2xl font-bold">{buyerPlots.length}</p>
              </div>
              <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/30">
                <MapPin className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Paid</p>
                <p className="text-2xl font-bold text-emerald-600">{formatCurrency(totalPaid)}</p>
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
                <p className="text-xs text-muted-foreground">Outstanding Balance</p>
                <p className="text-2xl font-bold text-rose-600">{formatCurrency(outstanding)}</p>
              </div>
              <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/30">
                <IndianRupee className="w-5 h-5 text-rose-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Transactions</p>
                <p className="text-2xl font-bold">{buyerTransactions.length}</p>
              </div>
              <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30">
                <FileText className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Plot Bookings Section */}
      {buyerPlots.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary" />
                Plot Bookings
              </CardTitle>
              <div className="flex items-center gap-2 no-print">
                <Badge variant="secondary" className="text-xs">{buyerPlots.length} plots</Badge>
                <div className="flex items-center border rounded-lg">
                  <Button
                    variant={plotsDisplayMode === 'card' ? 'secondary' : 'ghost'}
                    size="icon"
                    className="h-7 w-7 rounded-r-none"
                    onClick={() => setPlotsDisplayMode('card')}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant={plotsDisplayMode === 'table' ? 'secondary' : 'ghost'}
                    size="icon"
                    className="h-7 w-7 rounded-l-none"
                    onClick={() => setPlotsDisplayMode('table')}
                  >
                    <List className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {plotsDisplayMode === 'card' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {buyerPlots.map((plot) => (
                  <Card key={plot.id} className="border hover:shadow-sm transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <Link href={`/plots/${plot.id}`} className="text-base font-semibold hover:text-primary hover:underline">
                          Plot {plot.number}
                        </Link>
                        <Badge className={statusColors[plot.status]} variant="outline">
                          {plot.status.replace('-', ' ')}
                        </Badge>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Project</span>
                          <Link href={`/projects/${plot.projectId}`} className="font-medium hover:text-primary hover:underline">
                            {plot.project}
                          </Link>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Area</span>
                          <span className="font-medium">{plot.area.toLocaleString('en-IN')} sq ft</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Price</span>
                          <span className="font-bold">{'\u20B9'}{plot.price.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Booking Date</span>
                          <span className="font-medium flex items-center gap-1"><Calendar className="w-3 h-3" />{plot.bookingDate}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="text-xs font-medium">Plot Number</TableHead>
                    <TableHead className="text-xs font-medium">Project</TableHead>
                    <TableHead className="text-xs font-medium text-right">Area</TableHead>
                    <TableHead className="text-xs font-medium text-right">Price</TableHead>
                    <TableHead className="text-xs font-medium">Status</TableHead>
                    <TableHead className="text-xs font-medium">Booking Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {buyerPlots.map((plot) => (
                    <TableRow key={plot.id} className="hover:bg-muted/30 cursor-pointer" onClick={() => router.push(`/plots/${plot.id}`)}>
                      <TableCell className="text-sm font-medium">
                        <Link href={`/plots/${plot.id}`} className="hover:text-primary hover:underline" onClick={(e) => e.stopPropagation()}>
                          {plot.number}
                        </Link>
                      </TableCell>
                      <TableCell className="text-sm">
                        <Link href={`/projects/${plot.projectId}`} className="hover:text-primary hover:underline" onClick={(e) => e.stopPropagation()}>
                          {plot.project}
                        </Link>
                      </TableCell>
                      <TableCell className="text-sm text-right">{plot.area.toLocaleString('en-IN')} sq ft</TableCell>
                      <TableCell className="text-sm text-right font-medium">{'\u20B9'}{plot.price.toLocaleString('en-IN')}</TableCell>
                      <TableCell>
                        <Badge className={statusColors[plot.status]} variant="outline">{plot.status.replace('-', ' ')}</Badge>
                      </TableCell>
                      <TableCell className="text-sm">{plot.bookingDate}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      {/* Invoice History Section */}
      {buyerInvoices.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              Invoice History
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs font-medium">Invoice ID</TableHead>
                  <TableHead className="text-xs font-medium">Project</TableHead>
                  <TableHead className="text-xs font-medium text-right">Amount</TableHead>
                  <TableHead className="text-xs font-medium text-right">Paid Amount</TableHead>
                  <TableHead className="text-xs font-medium">Status</TableHead>
                  <TableHead className="text-xs font-medium">Due Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {buyerInvoices.map((inv) => (
                  <TableRow key={inv.id} className="hover:bg-muted/30">
                    <TableCell className="text-sm font-mono font-medium">{inv.id}</TableCell>
                    <TableCell className="text-sm">
                      <Link href={`/projects/${getProjectId(inv.project)}`} className="hover:text-primary hover:underline">
                        {inv.project}
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm text-right font-medium">{'\u20B9'}{inv.amount.toLocaleString('en-IN')}</TableCell>
                    <TableCell className="text-sm text-right font-medium text-emerald-600">{'\u20B9'}{inv.paidAmount.toLocaleString('en-IN')}</TableCell>
                    <TableCell>
                      <Badge className={statusColors[inv.status]} variant="outline">{inv.status}</Badge>
                    </TableCell>
                    <TableCell className="text-sm">{inv.dueDate}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Transaction History Section */}
      {buyerTransactions.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <IndianRupee className="w-4 h-4 text-primary" />
                Transaction History
              </CardTitle>
              <div className="flex items-center gap-2 no-print">
                <Badge variant="secondary" className="text-xs">{buyerTransactions.length} entries</Badge>
                <div className="flex items-center border rounded-lg">
                  <Button
                    variant={txDisplayMode === 'card' ? 'secondary' : 'ghost'}
                    size="icon"
                    className="h-7 w-7 rounded-r-none"
                    onClick={() => setTxDisplayMode('card')}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant={txDisplayMode === 'table' ? 'secondary' : 'ghost'}
                    size="icon"
                    className="h-7 w-7 rounded-l-none"
                    onClick={() => setTxDisplayMode('table')}
                  >
                    <List className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {txDisplayMode === 'table' ? (
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="text-xs font-medium">Date</TableHead>
                    <TableHead className="text-xs font-medium">Particular</TableHead>
                    <TableHead className="text-xs font-medium">Account</TableHead>
                    <TableHead className="text-xs font-medium text-right">Debit</TableHead>
                    <TableHead className="text-xs font-medium text-right">Credit</TableHead>
                    <TableHead className="text-xs font-medium text-right">Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {buyerTransactions.map((tx) => {
                    const acctCode = getLedgerCode(tx.account);
                    return (
                      <TableRow key={tx.id} className="hover:bg-muted/30 cursor-pointer" onClick={() => router.push(`/transactions/${tx.id}`)}>
                        <TableCell className="text-sm">{tx.date}</TableCell>
                        <TableCell className="text-sm font-medium">
                          {tx.particular.split(' ').map((word, i) => {
                            const isPersonName = buyer.name.split(' ').some(n => n === word);
                            if (isPersonName) {
                              return <Link key={i} href={`/buyers/${id}`} className="hover:text-primary hover:underline" onClick={(e) => e.stopPropagation()}>{word}</Link>;
                            }
                            return <span key={i}>{word} </span>;
                          })}
                        </TableCell>
                        <TableCell className="text-sm">
                          <Link href={`/ledgers/${acctCode}`} className="font-medium hover:text-primary hover:underline" onClick={(e) => e.stopPropagation()}>
                            {tx.account}
                          </Link>
                        </TableCell>
                        <TableCell className="text-sm text-right font-medium text-rose-600">
                          {tx.debit ? '\u20B9' + tx.debit.toLocaleString('en-IN') : '-'}
                        </TableCell>
                        <TableCell className="text-sm text-right font-medium text-emerald-600">
                          {tx.credit ? '\u20B9' + tx.credit.toLocaleString('en-IN') : '-'}
                        </TableCell>
                        <TableCell className="text-sm text-right font-medium">{'\u20B9'}{tx.balance.toLocaleString('en-IN')}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {buyerTransactions.map((tx) => {
                  const acctCode = getLedgerCode(tx.account);
                  return (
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
                          <Link href={`/ledgers/${acctCode}`} className="font-medium hover:text-primary hover:underline">
                            {tx.account}
                          </Link>
                        </div>
                        <div className="flex items-center justify-between">
                          <Link href={`/buyers/${id}`} className="text-xs text-muted-foreground hover:text-primary hover:underline">
                            {buyer.name}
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
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Voucher History Section */}
      {buyerVouchers.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              Voucher History
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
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
                {buyerVouchers.map((v) => (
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
                      <Badge className={statusColors[v.status]} variant="outline">{v.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Payment Schedule Section */}
      {paymentMilestones.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              Payment Schedule
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs font-medium">Milestone</TableHead>
                  <TableHead className="text-xs font-medium text-right">Amount</TableHead>
                  <TableHead className="text-xs font-medium text-right">Paid</TableHead>
                  <TableHead className="text-xs font-medium">Due Date</TableHead>
                  <TableHead className="text-xs font-medium">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paymentMilestones.map((milestone, i) => (
                  <TableRow key={i} className="hover:bg-muted/30">
                    <TableCell className="text-sm font-medium">{milestone.name}</TableCell>
                    <TableCell className="text-sm text-right">{'\u20B9'}{milestone.amount.toLocaleString('en-IN')}</TableCell>
                    <TableCell className="text-sm text-right font-medium text-emerald-600">
                      {'\u20B9'}{milestone.paid.toLocaleString('en-IN')}
                    </TableCell>
                    <TableCell className="text-sm">{milestone.dueDate}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          milestone.status === 'paid'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400'
                            : milestone.status === 'partial'
                            ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400'
                            : 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-950/30 dark:text-slate-400'
                        }
                        variant="outline"
                      >
                        {milestone.status}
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
