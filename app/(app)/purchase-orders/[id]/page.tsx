'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageLoader } from '@/components/ui/page-loader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, IndianRupee, Truck, Package, Clock, Calendar, Printer, Download, FileText, Phone, Mail, Chrome as Home, Building2, CircleCheck as CheckCircle2, TriangleAlert as AlertTriangle } from 'lucide-react';
import { mockPurchaseOrders, mockVendors, mockProjects, mockAccounts, mockTransactions } from '@/lib/mock-data';

// ---------- Color Maps ----------

const statusColors: Record<string, string> = {
  draft: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-950/30 dark:text-slate-400',
  approved: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  partial: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400',
};

// ---------- Helpers ----------

function findProjectId(projectName: string): string {
  const project = mockProjects.find((p) => p.name === projectName);
  return project?.id ?? '';
}

// ---------- Component ----------

export default function PurchaseOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const id = params.id as string;
  const po = useMemo(() => mockPurchaseOrders.find((p) => p.id === id), [id]);

  // Find vendor details
  const vendor = useMemo(() => {
    if (!po) return null;
    return mockVendors.find((v) => v.id === po.vendorId) ?? null;
  }, [po]);

  // Find linked ledger entries (transactions for this vendor/project)
  const linkedTransactions = useMemo(() => {
    if (!po || !vendor) return [];
    return mockTransactions.filter((t) =>
      t.particular.toLowerCase().includes(vendor.name.toLowerCase().split(' ')[0].toLowerCase()) ||
      (t.project === po.project && (t.account.toLowerCase().includes('purchase') || t.account.toLowerCase().includes('material')))
    ).slice(0, 5);
  }, [po, vendor]);

  if (!po) {
    return (
      <div className="max-w-full animate-fade-in space-y-6">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push('/purchase-orders')}>
            <ArrowLeft className="w-4 h-4 mr-2" />Back to Purchase Orders
          </Button>
        </div>
        <Card>
          <CardContent className="p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">Purchase Order Not Found</h2>
                <p className="text-muted-foreground mt-1">No purchase order found with ID: {id}</p>
              </div>
              <Button variant="outline" onClick={() => router.push('/purchase-orders')}>
                Return to Purchase Orders
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const projectId = findProjectId(po.project);
  const totalReceived = po.items.reduce((s, item) => s + item.received, 0);
  const totalOrdered = po.items.reduce((s, item) => s + item.qty, 0);
  const pendingQty = totalOrdered - totalReceived;

  return (
    <div className="max-w-full animate-fade-in space-y-6">
      {initialLoading && <PageLoader />}

      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/dashboard" className="hover:text-primary hover:underline">Home</Link>
        <span>/</span>
        <Link href="/purchase-orders" className="hover:text-primary hover:underline">Purchase Orders</Link>
        <span>/</span>
        <span className="text-foreground font-medium">{po.id}</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push('/purchase-orders')}>
            <ArrowLeft className="w-4 h-4 mr-2" />Back
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight font-mono">{po.id}</h1>
              <Badge className={statusColors[po.status]} variant="outline">
                {po.status.charAt(0).toUpperCase() + po.status.slice(1)}
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm mt-1">{po.vendor} &middot; {po.date}</p>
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

      {/* PO Header Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="w-3 h-3" /> Order Date</p>
            <p className="text-lg font-semibold mt-1">{po.date}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Amount</p>
            <p className="text-lg font-semibold mt-1">{'\u20B9'}{po.totalAmount.toLocaleString('en-IN')}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Status</p>
            <Badge className={`${statusColors[po.status]} mt-1`} variant="outline">
              {po.status.charAt(0).toUpperCase() + po.status.slice(1)}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Vendor Section */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Truck className="w-4 h-4 text-primary" />
            Vendor Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          {vendor ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground">Vendor Name</span>
                <Link href={`/vendors/${vendor.id}`} className="text-sm font-medium hover:text-primary hover:underline">
                  {vendor.name}
                </Link>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground">Contact Person</span>
                <span className="text-sm font-medium">{vendor.contactPerson}</span>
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
                <span className="text-sm text-muted-foreground flex items-center gap-1"><Home className="w-3 h-3" /> Address</span>
                <span className="text-sm font-medium">{vendor.address}</span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Vendor: {po.vendor}</p>
          )}
        </CardContent>
      </Card>

      {/* Project Section */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Building2 className="w-4 h-4 text-primary" />
            Project
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Link href={`/projects/${projectId}`} className="text-lg font-semibold hover:text-primary hover:underline">
            {po.project}
          </Link>
        </CardContent>
      </Card>

      {/* Items Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Items</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="text-xs font-medium">#</TableHead>
                <TableHead className="text-xs font-medium">Material</TableHead>
                <TableHead className="text-xs font-medium text-right">Quantity</TableHead>
                <TableHead className="text-xs font-medium text-right">Rate</TableHead>
                <TableHead className="text-xs font-medium text-right">Amount</TableHead>
                <TableHead className="text-xs font-medium text-right">Received Qty</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {po.items.map((item, i) => (
                <TableRow key={i}>
                  <TableCell className="text-sm text-muted-foreground">{i + 1}</TableCell>
                  <TableCell className="text-sm font-medium">{item.material}</TableCell>
                  <TableCell className="text-sm text-right">{item.qty.toLocaleString()} {item.unit}</TableCell>
                  <TableCell className="text-sm text-right">{'\u20B9'}{item.rate.toLocaleString()}</TableCell>
                  <TableCell className="text-sm text-right font-medium">{'\u20B9'}{item.amount.toLocaleString()}</TableCell>
                  <TableCell className="text-sm text-right">
                    {item.received > 0 ? (
                      <Badge variant="outline" className="text-xs bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400">
                        {item.received} / {item.qty}
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400">
                        Pending
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="bg-muted/30 font-semibold">
                <TableCell colSpan={4} className="text-sm text-right">Total</TableCell>
                <TableCell className="text-sm text-right">{'\u20B9'}{po.totalAmount.toLocaleString()}</TableCell>
                <TableCell />
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Amount</p>
                <p className="text-xl font-bold">{'\u20B9'}{po.totalAmount.toLocaleString('en-IN')}</p>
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
                <p className="text-xs text-muted-foreground">Received</p>
                <p className="text-xl font-bold text-emerald-600">{totalReceived.toLocaleString()}</p>
              </div>
              <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Pending</p>
                <p className="text-xl font-bold text-amber-600">{pendingQty.toLocaleString()}</p>
              </div>
              <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30">
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Linked Ledger Section */}
      {linkedTransactions.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              Linked Ledger Entries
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
                </TableRow>
              </TableHeader>
              <TableBody>
                {linkedTransactions.map((t) => {
                  const acctCode = mockAccounts.find((a) => a.name === t.account)?.code ?? '0000';
                  return (
                    <TableRow key={t.id} className="hover:bg-muted/30 cursor-pointer" onClick={() => router.push(`/transactions/${t.id}`)}>
                      <TableCell className="text-sm">{t.date}</TableCell>
                      <TableCell className="text-sm">
                        <Link href={`/ledgers/${acctCode}`} className="font-medium hover:text-primary hover:underline" onClick={(e) => e.stopPropagation()}>
                          {t.account}
                        </Link>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{t.particular}</TableCell>
                      <TableCell className="text-sm text-right font-medium text-rose-600">
                        {t.debit ? '\u20B9' + t.debit.toLocaleString('en-IN') : '-'}
                      </TableCell>
                      <TableCell className="text-sm text-right font-medium text-emerald-600">
                        {t.credit ? '\u20B9' + t.credit.toLocaleString('en-IN') : '-'}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Notes */}
      {po.notes && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{po.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
