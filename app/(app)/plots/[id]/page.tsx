'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageLoader } from '@/components/ui/page-loader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  ArrowLeft,
  MapPin,
  IndianRupee,
  Maximize2,
  Calendar,
  User,
  BookOpen,
  Printer,
  Download,
  TriangleAlert as AlertTriangle,
} from 'lucide-react';
import { mockPlots, mockProjects, mockTransactions, mockInvoices } from '@/lib/mock-data';

const Plot3DEditor = dynamic(() => import('@/components/plot-3d-editor').then((mod) => mod.Plot3DEditor), { ssr: false });

// ---------- Color Maps ----------

const statusColors: Record<string, string> = {
  available: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  sold: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400',
  reserved: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  'under-construction': 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/30 dark:text-orange-400',
};

// ---------- Helpers ----------

function generateBuyerId(name: string): string {
  const seed = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return `BUY-${String(seed % 1000).padStart(3, '0')}`;
}

function generateBookingId(plotId: string): string {
  return `BK-${String(parseInt(plotId, 10)).padStart(3, '0')}`;
}

function parseDimensions(dim: string): { width: number; height: number } | null {
  if (!dim) return null;
  const parts = dim.toLowerCase().split('x');
  if (parts.length !== 2) return null;
  const w = parseFloat(parts[0].trim());
  const h = parseFloat(parts[1].trim());
  if (isNaN(w) || isNaN(h) || w <= 0 || h <= 0) return null;
  return { width: w, height: h };
}

function formatCurrency(amount: number): string {
  if (amount >= 10000000) return `\u20B9${(amount / 10000000).toFixed(2)}Cr`;
  if (amount >= 100000) return `\u20B9${(amount / 100000).toFixed(1)}L`;
  return `\u20B9${amount.toLocaleString('en-IN')}`;
}

// ---------- Component ----------

export default function PlotDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const id = params.id as string;
  const plot = useMemo(() => mockPlots.find((p) => p.id === id), [id]);

  // Find related transactions for this plot's project
  const plotTransactions = useMemo(() => {
    if (!plot) return [];
    return mockTransactions.filter((t) => t.project === plot.project).slice(0, 6);
  }, [plot]);

  // Find booking info
  const bookingInfo = useMemo(() => {
    if (!plot || !plot.bookedBy) return null;
    const matchingInvoice = mockInvoices.find((inv) => inv.client === plot.bookedBy);
    return {
      buyerName: plot.bookedBy,
      buyerId: generateBuyerId(plot.bookedBy),
      bookingId: generateBookingId(plot.id),
      bookingDate: plot.bookingDate,
      amount: plot.price,
      paidAmount: matchingInvoice?.paidAmount ?? Math.round(plot.price * 0.3),
    };
  }, [plot]);

  if (!plot) {
    return (
      <div className="max-w-full animate-fade-in space-y-6">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push('/plots')}>
            <ArrowLeft className="w-4 h-4 mr-2" />Back to Plots
          </Button>
        </div>
        <Card>
          <CardContent className="p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">Plot Not Found</h2>
                <p className="text-muted-foreground mt-1">No plot found with ID: {id}</p>
              </div>
              <Button variant="outline" onClick={() => router.push('/plots')}>
                Return to Plots
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const dims = parseDimensions(plot.dimensions);

  return (
    <div className="max-w-full animate-fade-in space-y-6">
      {initialLoading && <PageLoader />}

      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/dashboard" className="hover:text-primary hover:underline">Home</Link>
        <span>/</span>
        <Link href="/plots" className="hover:text-primary hover:underline">Plots</Link>
        <span>/</span>
        <span className="text-foreground font-medium">{plot.number}</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push('/plots')}>
            <ArrowLeft className="w-4 h-4 mr-2" />Back
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">Plot {plot.number}</h1>
              <Badge className={statusColors[plot.status]} variant="outline">
                {plot.status.replace('-', ' ')}
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm">{plot.project}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Printer className="w-4 h-4 mr-2" />Print
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />Download
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Total Price</p>
            <p className="text-2xl font-bold">{formatCurrency(plot.price)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Area</p>
            <p className="text-2xl font-bold">{plot.area.toLocaleString('en-IN')} <span className="text-sm font-normal text-muted-foreground">sq ft</span></p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Rate per sq ft</p>
            <p className="text-2xl font-bold flex items-center gap-1"><IndianRupee className="w-5 h-5" />{plot.rate.toLocaleString('en-IN')}</p>
          </CardContent>
        </Card>
      </div>

      {/* Project Section */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary" />
            Project
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Link href={`/projects/${plot.projectId}`} className="text-lg font-semibold hover:text-primary hover:underline">
            {plot.project}
          </Link>
        </CardContent>
      </Card>

      {/* Booking Section */}
      {(plot.status === 'sold' || plot.status === 'reserved') && bookingInfo && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary" />
              Booking Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground">Buyer Name</span>
                <Link href={`/buyers/${bookingInfo.buyerId}`} className="text-sm font-medium hover:text-primary hover:underline">
                  {bookingInfo.buyerName}
                </Link>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground">Booking Reference</span>
                <Link href={`/bookings/${bookingInfo.bookingId}`} className="text-sm font-medium hover:text-primary hover:underline font-mono">
                  {bookingInfo.bookingId}
                </Link>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground">Booking Date</span>
                <span className="text-sm font-medium flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {bookingInfo.bookingDate}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground">Total Amount</span>
                <span className="text-sm font-bold">{'\u20B9'}{bookingInfo.amount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground">Paid Amount</span>
                <span className="text-sm font-semibold text-emerald-600">{'\u20B9'}{bookingInfo.paidAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground">Outstanding</span>
                <span className="text-sm font-semibold text-rose-600">{'\u20B9'}{(bookingInfo.amount - bookingInfo.paidAmount).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Dimensions Section */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Plot Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-muted-foreground">Plot Number</span>
              <span className="text-sm font-medium">{plot.number}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-muted-foreground">Status</span>
              <Badge className={statusColors[plot.status]} variant="outline">{plot.status.replace('-', ' ')}</Badge>
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-muted-foreground">Facing</span>
              <span className="text-sm font-medium">{plot.facing}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-muted-foreground">Dimensions</span>
              <span className="text-sm font-medium">{plot.dimensions}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-muted-foreground">Area</span>
              <span className="text-sm font-medium">{plot.area.toLocaleString('en-IN')} sq ft</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-muted-foreground">Rate per sq ft</span>
              <span className="text-sm font-medium flex items-center gap-1"><IndianRupee className="w-3 h-3" />{plot.rate.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-muted-foreground">Total Price</span>
              <span className="text-sm font-bold">{formatCurrency(plot.price)}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-muted-foreground">Project</span>
              <Link href={`/projects/${plot.projectId}`} className="text-sm font-medium hover:text-primary hover:underline">
                {plot.project}
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 3D Model */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Maximize2 className="w-4 h-4" /> 3D Plot Model
          </CardTitle>
        </CardHeader>
        <CardContent>
          {dims ? (
            <Plot3DEditor
              width={dims.width}
              depth={dims.height}
              plotNumber={plot.number}
              facing={plot.facing.toLowerCase()}
              price={plot.price}
            />
          ) : (
            <div className="border rounded-lg p-6 bg-muted/30 min-h-[240px] flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <Maximize2 className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No dimensions available for this plot</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Transaction History */}
      {plotTransactions.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-primary" />
              Transaction History
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs font-medium">Date</TableHead>
                  <TableHead className="text-xs font-medium">Account</TableHead>
                  <TableHead className="text-xs font-medium">Particular</TableHead>
                  <TableHead className="text-xs font-medium text-right">Debit</TableHead>
                  <TableHead className="text-xs font-medium text-right">Credit</TableHead>
                  <TableHead className="text-xs font-medium text-right">Balance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {plotTransactions.map((t) => (
                  <TableRow
                    key={t.id}
                    className="hover:bg-muted/30 cursor-pointer"
                    onClick={() => router.push(`/transactions/${t.id}`)}
                  >
                    <TableCell className="text-sm">{t.date}</TableCell>
                    <TableCell className="text-sm font-medium">{t.account}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{t.particular}</TableCell>
                    <TableCell className="text-sm text-right font-medium text-rose-600">
                      {t.debit ? '\u20B9' + t.debit.toLocaleString('en-IN') : '-'}
                    </TableCell>
                    <TableCell className="text-sm text-right font-medium text-emerald-600">
                      {t.credit ? '\u20B9' + t.credit.toLocaleString('en-IN') : '-'}
                    </TableCell>
                    <TableCell className="text-sm text-right font-medium">{'\u20B9'}{t.balance.toLocaleString('en-IN')}</TableCell>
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
