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
import { ArrowLeft, IndianRupee, ArrowUpRight, ArrowDownRight, ArrowRightLeft, Receipt, Calendar, FileText, Printer, Download, CircleCheck as CheckCircle2, Clock, TriangleAlert as AlertTriangle, Building2, User } from 'lucide-react';
import { mockVouchers, mockTransactions, mockAccounts, mockProjects, mockPlots, mockVendors } from '@/lib/mock-data';

// ---------- Color Maps ----------

const typeColors: Record<string, string> = {
  payment: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400',
  receipt: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  journal: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400',
  contra: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
};

const statusColors: Record<string, string> = {
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  pending: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400',
  draft: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-950/30 dark:text-slate-400',
};

const typeLabels: Record<string, string> = {
  payment: 'Payment Voucher',
  receipt: 'Receipt Voucher',
  journal: 'Journal Voucher',
  contra: 'Contra Voucher',
};

// ---------- Helpers ----------

function findAccountCode(accountName: string): string {
  const acct = mockAccounts.find((a) => a.name === accountName);
  return acct?.code ?? '0000';
}

function findPayeeLink(payee: string): { href: string; type: string } | null {
  // Check if payee is a buyer
  const bookedPlots = mockPlots.filter((p) => p.bookedBy === payee);
  if (bookedPlots.length > 0) {
    const seed = payee.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    return { href: `/buyers/BUY-${String(seed % 1000).padStart(3, '0')}`, type: 'buyer' };
  }
  // Check if payee is a vendor
  const vendor = mockVendors.find((v) => v.name === payee);
  if (vendor) {
    return { href: `/vendors/${vendor.id}`, type: 'vendor' };
  }
  return null;
}

function findProjectId(projectName: string): string {
  const project = mockProjects.find((p) => p.name === projectName);
  return project?.id ?? '';
}

// ---------- Component ----------

export default function VoucherDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const id = params.id as string;
  const voucher = useMemo(() => mockVouchers.find((v) => v.id === id), [id]);

  // Find linked transactions for this voucher
  const linkedTransactions = useMemo(() => {
    if (!voucher) return [];
    return mockTransactions.filter((t) =>
      voucher.items.some((item) => item.account === t.account && item.particular === t.particular)
    );
  }, [voucher]);

  if (!voucher) {
    return (
      <div className="max-w-full animate-fade-in space-y-6">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push('/vouchers')}>
            <ArrowLeft className="w-4 h-4 mr-2" />Back to Vouchers
          </Button>
        </div>
        <Card>
          <CardContent className="p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">Voucher Not Found</h2>
                <p className="text-muted-foreground mt-1">No voucher found with ID: {id}</p>
              </div>
              <Button variant="outline" onClick={() => router.push('/vouchers')}>
                Return to Vouchers
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const payeeLink = findPayeeLink(voucher.payee);
  const projectId = voucher.project ? findProjectId(voucher.project) : '';
  const totalDebit = voucher.items.reduce((s, i) => s + i.debit, 0);
  const totalCredit = voucher.items.reduce((s, i) => s + i.credit, 0);
  const difference = Math.abs(totalDebit - totalCredit);
  const isBalanced = totalDebit === totalCredit && totalDebit > 0;

  return (
    <div className="max-w-full animate-fade-in space-y-6">
      {initialLoading && <PageLoader />}

      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/dashboard" className="hover:text-primary hover:underline">Home</Link>
        <span>/</span>
        <Link href="/vouchers" className="hover:text-primary hover:underline">Vouchers</Link>
        <span>/</span>
        <span className="text-foreground font-medium">{voucher.id}</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push('/vouchers')}>
            <ArrowLeft className="w-4 h-4 mr-2" />Back
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight font-mono">{voucher.id}</h1>
              <Badge className={typeColors[voucher.type]} variant="outline">{typeLabels[voucher.type]}</Badge>
              <Badge className={statusColors[voucher.status]} variant="outline">
                <span className="flex items-center gap-1">
                  {voucher.status === 'approved' && <CheckCircle2 className="w-3 h-3" />}
                  {voucher.status === 'pending' && <Clock className="w-3 h-3" />}
                  <span className="capitalize">{voucher.status}</span>
                </span>
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm mt-1">{voucher.description}</p>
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

      {/* Voucher Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="w-3 h-3" /> Date</p>
            <p className="text-lg font-semibold mt-1">{voucher.date}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Payee</p>
            {payeeLink ? (
              <Link href={payeeLink.href} className="text-lg font-semibold mt-1 hover:text-primary hover:underline block">
                {voucher.payee || 'N/A'}
              </Link>
            ) : (
              <p className="text-lg font-semibold mt-1">{voucher.payee || 'N/A'}</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Status</p>
            <Badge className={`${statusColors[voucher.status]} mt-1`} variant="outline">
              <span className="flex items-center gap-1 capitalize">
                {voucher.status === 'approved' && <CheckCircle2 className="w-3 h-3" />}
                {voucher.status === 'pending' && <Clock className="w-3 h-3" />}
                {voucher.status}
              </span>
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Line Items */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Line Items</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="text-xs font-medium">Account</TableHead>
                <TableHead className="text-xs font-medium">Particular</TableHead>
                <TableHead className="text-xs font-medium text-right">Debit</TableHead>
                <TableHead className="text-xs font-medium text-right">Credit</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {voucher.items.map((item, idx) => (
                <TableRow key={idx}>
                  <TableCell className="text-sm font-medium">
                    <Link href={`/ledgers/${findAccountCode(item.account)}`} className="hover:text-primary hover:underline">
                      {item.account}
                    </Link>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{item.particular}</TableCell>
                  <TableCell className="text-sm font-medium text-right">
                    {item.debit > 0 ? '\u20B9' + item.debit.toLocaleString('en-IN') : '-'}
                  </TableCell>
                  <TableCell className="text-sm font-medium text-right">
                    {item.credit > 0 ? '\u20B9' + item.credit.toLocaleString('en-IN') : '-'}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="bg-muted/30 font-semibold">
                <TableCell colSpan={2} className="text-sm">Total</TableCell>
                <TableCell className="text-sm text-right">{'\u20B9'}{totalDebit.toLocaleString('en-IN')}</TableCell>
                <TableCell className="text-sm text-right">{'\u20B9'}{totalCredit.toLocaleString('en-IN')}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Summary: Total Debit, Credit, Difference */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Debit</p>
                <p className="text-xl font-bold text-rose-600">{'\u20B9'}{totalDebit.toLocaleString('en-IN')}</p>
              </div>
              <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/30">
                <ArrowUpRight className="w-5 h-5 text-rose-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Credit</p>
                <p className="text-xl font-bold text-emerald-600">{'\u20B9'}{totalCredit.toLocaleString('en-IN')}</p>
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
                <p className="text-xs text-muted-foreground">Difference</p>
                <p className={`text-xl font-bold ${isBalanced ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {isBalanced ? 'Balanced' : '\u20B9' + difference.toLocaleString('en-IN')}
                </p>
              </div>
              <div className={`p-2 rounded-lg ${isBalanced ? 'bg-emerald-50 dark:bg-emerald-950/30' : 'bg-rose-50 dark:bg-rose-950/30'}`}>
                {isBalanced ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <AlertTriangle className="w-5 h-5 text-rose-600" />}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Linked Transactions */}
      {linkedTransactions.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Receipt className="w-4 h-4 text-primary" />
              Linked Transactions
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
                {linkedTransactions.map((t) => (
                  <TableRow
                    key={t.id}
                    className="hover:bg-muted/30 cursor-pointer"
                    onClick={() => router.push(`/transactions/${t.id}`)}
                  >
                    <TableCell className="text-sm">{t.date}</TableCell>
                    <TableCell className="text-sm">
                      <Link href={`/ledgers/${findAccountCode(t.account)}`} className="font-medium hover:text-primary hover:underline" onClick={(e) => e.stopPropagation()}>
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
                    <TableCell className="text-sm text-right font-medium">{'\u20B9'}{t.balance.toLocaleString('en-IN')}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Project Section */}
      {voucher.project && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Building2 className="w-4 h-4 text-primary" />
              Project
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Link href={`/projects/${projectId}`} className="text-lg font-semibold hover:text-primary hover:underline">
              {voucher.project}
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Voucher Preview (Print-formatted) */}
      <Card className="overflow-hidden">
        <CardHeader className="pb-3 bg-muted/30">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            Voucher Preview
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="max-w-2xl mx-auto p-6 border rounded-lg text-sm" style={{ fontFamily: 'Georgia, serif' }}>
            {/* Header */}
            <div className="text-center border-b-2 border-foreground pb-3 mb-4">
              <h2 className="text-lg font-bold tracking-wide">BuildTrack Pro</h2>
              <p className="text-muted-foreground text-xs">Construction & Real Estate Management</p>
            </div>

            {/* Voucher type and number */}
            <div className="flex items-center justify-between mb-4">
              <span className={`font-bold text-sm px-2 py-0.5 rounded ${typeColors[voucher.type]}`}>
                {typeLabels[voucher.type]}
              </span>
              <span className="text-muted-foreground font-mono">Vch #{voucher.id}</span>
            </div>

            {/* Info row */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 py-2 border-b border-dashed border-muted-foreground/20 mb-4">
              <div>
                <span className="text-muted-foreground">Date:</span>
                <span className="ml-2 font-medium">{voucher.date}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Party:</span>
                <span className="ml-2 font-medium">{voucher.payee || 'N/A'}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Project:</span>
                <span className="ml-2 font-medium">{voucher.project || 'N/A'}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Status:</span>
                <span className="ml-2 font-medium capitalize">{voucher.status}</span>
              </div>
            </div>

            {/* Line items */}
            <table className="w-full text-xs mb-4">
              <thead>
                <tr className="border-b border-muted-foreground/20">
                  <th className="text-left py-1 font-medium">Account</th>
                  <th className="text-left py-1 font-medium">Particular</th>
                  <th className="text-right py-1 font-medium text-rose-600">Dr</th>
                  <th className="text-right py-1 font-medium text-emerald-600">Cr</th>
                </tr>
              </thead>
              <tbody>
                {voucher.items.map((item, idx) => (
                  <tr key={idx} className="border-b border-muted-foreground/5">
                    <td className="py-1">{item.account}</td>
                    <td className="py-1">{item.particular}</td>
                    <td className="text-right py-1">{item.debit > 0 ? '\u20B9' + item.debit.toLocaleString('en-IN') : ''}</td>
                    <td className="text-right py-1">{item.credit > 0 ? '\u20B9' + item.credit.toLocaleString('en-IN') : ''}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-muted-foreground/20 font-bold">
                  <td colSpan={2} className="py-1">Total</td>
                  <td className="text-right py-1 text-rose-600">{'\u20B9'}{totalDebit.toLocaleString('en-IN')}</td>
                  <td className="text-right py-1 text-emerald-600">{'\u20B9'}{totalCredit.toLocaleString('en-IN')}</td>
                </tr>
              </tfoot>
            </table>

            {/* Narration */}
            {voucher.description && (
              <div className="pt-2 border-t border-dashed border-muted-foreground/20 mb-4">
                <span className="text-muted-foreground">Narration:</span>
                <span className="ml-2 italic">{voucher.description}</span>
              </div>
            )}

            {/* Signature area */}
            <div className="grid grid-cols-2 gap-8 pt-4 border-t border-muted-foreground/20">
              <div className="text-center">
                <div className="border-b border-muted-foreground/30 mb-1 h-8" />
                <span className="text-muted-foreground text-xs">Prepared By</span>
              </div>
              <div className="text-center">
                <div className="border-b border-muted-foreground/30 mb-1 h-8" />
                <span className="text-muted-foreground text-xs">Approved By</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
