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
import { ArrowLeft, Chrome as Home, ChevronRight, Printer, Download, Star, Phone, Mail, MapPin, Building2, FileText, IndianRupee, TriangleAlert as AlertTriangle, Calendar } from 'lucide-react';
import { mockVendors, mockPurchaseOrders, mockTransactions, mockVouchers, mockAccounts, mockProjects } from '@/lib/mock-data';

// ---------- Helpers ----------

const getLedgerCode = (name: string) => mockAccounts.find(a => a.name === name)?.code || name;

const getProjectId = (name: string) => mockProjects.find(p => p.name === name)?.id || '';

function formatCurrency(amount: number): string {
  if (amount >= 10000000) return `\u20B9${(amount / 10000000).toFixed(2)}Cr`;
  if (amount >= 100000) return `\u20B9${(amount / 100000).toFixed(1)}L`;
  return `\u20B9${amount.toLocaleString('en-IN')}`;
}

// ---------- Color Maps ----------

const statusColors: Record<string, string> = {
  draft: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-950/30 dark:text-slate-400',
  approved: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  partial: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400',
  pending: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400',
};

// ---------- Component ----------

export default function VendorDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const id = params.id as string;

  // Find vendor from mockVendors by id
  const vendor = useMemo(() => {
    return mockVendors.find((v) => v.id === id) ?? null;
  }, [id]);

  // Related data
  const vendorPurchaseOrders = useMemo(() => {
    if (!vendor) return [];
    return mockPurchaseOrders.filter((po) => po.vendorId === vendor.id);
  }, [vendor]);

  const vendorTransactions = useMemo(() => {
    if (!vendor) return [];
    return mockTransactions.filter((t) =>
      t.particular.toLowerCase().includes(vendor.name.toLowerCase().split(' ')[0].toLowerCase())
    );
  }, [vendor]);

  const vendorVouchers = useMemo(() => {
    if (!vendor) return [];
    return mockVouchers.filter((v) => v.payee === vendor.name);
  }, [vendor]);

  const totalValue = useMemo(() => vendorPurchaseOrders.reduce((sum, po) => sum + po.totalAmount, 0), [vendorPurchaseOrders]);
  const outstanding = vendor ? Math.round(vendor.totalValue * 0.15) : 0;

  if (!vendor) {
    return (
      <div className="max-w-full animate-fade-in space-y-6">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push('/vendors')}>
            <ArrowLeft className="w-4 h-4 mr-2" />Back to Vendors
          </Button>
        </div>
        <Card>
          <CardContent className="p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">Vendor Not Found</h2>
                <p className="text-muted-foreground mt-1">No vendor found with ID: {id}</p>
              </div>
              <Button variant="outline" onClick={() => router.push('/vendors')}>
                Return to Vendors
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const vendorInitial = vendor.name.charAt(0).toUpperCase();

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
        <Link href="/vendors" className="hover:text-primary hover:underline">Vendors</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-foreground font-medium">{vendor.name}</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 no-print">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push('/vendors')}>
            <ArrowLeft className="w-4 h-4 mr-2" />Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{vendor.name}</h1>
            <p className="text-muted-foreground text-sm">{vendor.category} &middot; {vendor.id}</p>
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

      {/* Vendor Profile Section */}
      <div className="print-area">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Building2 className="w-4 h-4 text-primary" />
              Vendor Profile
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-start gap-6">
              <div className="w-20 h-20 rounded-full bg-primary/10 text-primary flex items-center justify-center text-2xl font-bold shrink-0">
                {vendorInitial}
              </div>
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-sm text-muted-foreground">Company Name</span>
                  <span className="text-lg font-semibold">{vendor.name}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-sm text-muted-foreground">Contact Person</span>
                  <span className="text-sm font-medium">{vendor.contactPerson}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-sm text-muted-foreground">Category</span>
                  <Badge variant="outline" className="text-xs">{vendor.category}</Badge>
                </div>
                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-sm text-muted-foreground">Rating</span>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < vendor.rating
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-muted-foreground/30'
                        }`}
                      />
                    ))}
                    <span className="text-xs text-muted-foreground ml-1">({vendor.rating}/5)</span>
                  </div>
                </div>
                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-sm text-muted-foreground flex items-center gap-1"><Phone className="w-3 h-3" /> Phone</span>
                  <span className="text-sm font-medium">{vendor.phone}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-sm text-muted-foreground flex items-center gap-1"><Mail className="w-3 h-3" /> Email</span>
                  <span className="text-sm font-medium">{vendor.email}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b md:col-span-2">
                  <span className="text-sm text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" /> Address</span>
                  <span className="text-sm font-medium">{vendor.address}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-sm text-muted-foreground">GST Number</span>
                  <span className="text-sm font-medium font-mono">{vendor.gstNumber}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <Badge
                    className={vendor.isActive
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400'
                      : 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-950/30 dark:text-slate-400'
                    }
                    variant="outline"
                  >
                    {vendor.isActive ? 'Active' : 'Inactive'}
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
                <p className="text-xs text-muted-foreground">Total Orders</p>
                <p className="text-2xl font-bold">{vendor.totalOrders}</p>
              </div>
              <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/30">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Value</p>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(vendor.totalValue)}</p>
              </div>
              <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/30">
                <IndianRupee className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Outstanding</p>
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
                <p className="text-xs text-muted-foreground">Rating</p>
                <div className="flex items-center gap-1 mt-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < vendor.rating
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-muted-foreground/30'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30">
                <Star className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Purchase Orders Section */}
      {vendorPurchaseOrders.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              Purchase Orders
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs font-medium">PO Number</TableHead>
                  <TableHead className="text-xs font-medium">Date</TableHead>
                  <TableHead className="text-xs font-medium">Status</TableHead>
                  <TableHead className="text-xs font-medium text-right">Total Amount</TableHead>
                  <TableHead className="text-xs font-medium">Project</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vendorPurchaseOrders.map((po) => (
                  <TableRow key={po.id} className="hover:bg-muted/30 cursor-pointer" onClick={() => router.push(`/purchase-orders/${po.id}`)}>
                    <TableCell className="text-sm font-mono font-medium">
                      <Link href={`/purchase-orders/${po.id}`} className="hover:text-primary hover:underline" onClick={(e) => e.stopPropagation()}>
                        {po.id}
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm">{po.date}</TableCell>
                    <TableCell>
                      <Badge className={statusColors[po.status]} variant="outline">
                        {po.status.charAt(0).toUpperCase() + po.status.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-right font-medium">{'\u20B9'}{po.totalAmount.toLocaleString('en-IN')}</TableCell>
                    <TableCell className="text-sm">
                      <Link href={`/projects/${getProjectId(po.project)}`} className="hover:text-primary hover:underline" onClick={(e) => e.stopPropagation()}>
                        {po.project}
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Transaction History Section */}
      {vendorTransactions.length > 0 && (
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
                  <TableHead className="text-xs font-medium">Particular</TableHead>
                  <TableHead className="text-xs font-medium">Account</TableHead>
                  <TableHead className="text-xs font-medium text-right">Debit</TableHead>
                  <TableHead className="text-xs font-medium text-right">Credit</TableHead>
                  <TableHead className="text-xs font-medium text-right">Balance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vendorTransactions.map((tx) => {
                  const acctCode = getLedgerCode(tx.account);
                  return (
                    <TableRow key={tx.id} className="hover:bg-muted/30 cursor-pointer" onClick={() => router.push(`/transactions/${tx.id}`)}>
                      <TableCell className="text-sm">{tx.date}</TableCell>
                      <TableCell className="text-sm font-medium">{tx.particular}</TableCell>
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
          </CardContent>
        </Card>
      )}

      {/* Voucher History Section */}
      {vendorVouchers.length > 0 && (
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
                {vendorVouchers.map((v) => (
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

      {/* Bank Details Card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Building2 className="w-4 h-4 text-primary" />
            Bank Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-muted-foreground">Bank Name</span>
              <span className="text-sm font-medium">{vendor.bankName || 'N/A'}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-muted-foreground">Account Number</span>
              <span className="text-sm font-medium font-mono">{vendor.bankAccount || 'N/A'}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
