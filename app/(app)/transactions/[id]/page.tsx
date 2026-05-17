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
import {
  ArrowLeft,
  IndianRupee,
  ArrowUpRight,
  ArrowDownRight,
  ClipboardList,
  Printer,
  Download,
  FileText,
  User,
  Building2,
  TriangleAlert as AlertTriangle,
  Link as LinkIcon,
} from 'lucide-react';
import { mockTransactions, mockVouchers, mockAccounts, mockPlots } from '@/lib/mock-data';

// ---------- Helpers ----------

function findAccountCode(accountName: string): string {
  const acct = mockAccounts.find((a) => a.name === accountName);
  return acct?.code ?? '0000';
}

function findAccountType(accountName: string): string {
  const acct = mockAccounts.find((a) => a.name === accountName);
  return acct?.type ?? 'unknown';
}

function findAccountBalance(accountName: string): number {
  const acct = mockAccounts.find((a) => a.name === accountName);
  return acct?.balance ?? 0;
}

function findLinkedVoucher(transaction: typeof mockTransactions[0]): (typeof mockVouchers[0]) | null {
  // Match voucher items that reference the same account and particular
  return mockVouchers.find((v) =>
    v.items.some((item) => item.account === transaction.account && item.particular === transaction.particular)
  ) ?? null;
}

function findRelatedTransactions(transaction: typeof mockTransactions[0]): typeof mockTransactions {
  const linkedVoucher = findLinkedVoucher(transaction);
  // Other transactions in same account or same particular
  return mockTransactions.filter((t) =>
    t.id !== transaction.id &&
    (t.account === transaction.account || (linkedVoucher && t.particular === transaction.particular))
  ).slice(0, 5);
}

function findPersonFromParticular(particular: string): { name: string; id: string; type: 'buyer' | 'employee' | 'vendor' } | null {
  // Try to find person names in the particular string
  const buyerNames = mockPlots.filter((p) => p.bookedBy).map((p) => p.bookedBy);
  for (const name of buyerNames) {
    if (particular.includes(name)) {
      const seed = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
      return { name, id: `BUY-${String(seed % 1000).padStart(3, '0')}`, type: 'buyer' };
    }
  }
  // Check vendor names
  for (const v of mockVouchers) {
    if (v.payee && particular.includes(v.payee)) {
      return { name: v.payee, id: v.id, type: 'vendor' };
    }
  }
  return null;
}

// ---------- Component ----------

export default function TransactionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const id = params.id as string;
  const transaction = useMemo(() => mockTransactions.find((t) => t.id === id), [id]);
  const linkedVoucher = useMemo(() => transaction ? findLinkedVoucher(transaction) : null, [transaction]);
  const relatedTransactions = useMemo(() => transaction ? findRelatedTransactions(transaction) : [], [transaction]);
  const personInfo = useMemo(() => transaction ? findPersonFromParticular(transaction.particular) : null, [transaction]);

  if (!transaction) {
    return (
      <div className="max-w-full animate-fade-in space-y-6">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push('/transactions')}>
            <ArrowLeft className="w-4 h-4 mr-2" />Back to Transactions
          </Button>
        </div>
        <Card>
          <CardContent className="p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">Transaction Not Found</h2>
                <p className="text-muted-foreground mt-1">No transaction found with ID: {id}</p>
              </div>
              <Button variant="outline" onClick={() => router.push('/transactions')}>
                Return to Transactions
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const accountCode = findAccountCode(transaction.account);
  const accountType = findAccountType(transaction.account);
  const accountBalance = findAccountBalance(transaction.account);

  return (
    <div className="max-w-full animate-fade-in space-y-6">
      {initialLoading && <PageLoader />}

      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/dashboard" className="hover:text-primary hover:underline">Home</Link>
        <span>/</span>
        <Link href="/transactions" className="hover:text-primary hover:underline">Transactions</Link>
        <span>/</span>
        <span className="text-foreground font-medium">TX-{transaction.id}</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push('/transactions')}>
            <ArrowLeft className="w-4 h-4 mr-2" />Back
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">Transaction TX-{transaction.id}</h1>
              <Badge variant="outline" className={transaction.debit > 0 ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400' : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400'}>
                {transaction.debit > 0 ? 'Debit' : 'Credit'}
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm">{transaction.particular}</p>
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

      {/* Transaction Header Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground flex items-center gap-1"><ClipboardList className="w-3 h-3" /> Date</p>
            <p className="text-lg font-semibold mt-1">{transaction.date}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Account</p>
            <Link href={`/ledgers/${accountCode}`} className="text-lg font-semibold mt-1 hover:text-primary hover:underline block">
              {transaction.account}
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Project</p>
            <p className="text-lg font-semibold mt-1">{transaction.project || 'General'}</p>
          </CardContent>
        </Card>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Debit</p>
                <p className="text-xl font-bold text-rose-600">
                  {transaction.debit ? '\u20B9' + transaction.debit.toLocaleString('en-IN') : '-'}
                </p>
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
                <p className="text-xs text-muted-foreground">Credit</p>
                <p className="text-xl font-bold text-emerald-600">
                  {transaction.credit ? '\u20B9' + transaction.credit.toLocaleString('en-IN') : '-'}
                </p>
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
                <p className="text-xs text-muted-foreground">Balance</p>
                <p className="text-xl font-bold">{'\u20B9'}{transaction.balance.toLocaleString('en-IN')}</p>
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
                <p className="text-xs text-muted-foreground">Project</p>
                <p className="text-lg font-semibold mt-0.5">{transaction.project || 'General'}</p>
              </div>
              <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950/30">
                <Building2 className="w-5 h-5 text-slate-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Linked Voucher */}
      {linkedVoucher && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <LinkIcon className="w-4 h-4 text-primary" />
              Linked Voucher
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center justify-between py-2 border-b md:flex-col md:items-start md:justify-start md:border-0">
                <span className="text-xs text-muted-foreground">Voucher ID</span>
                <Link href="/vouchers" className="font-medium font-mono hover:text-primary hover:underline">
                  {linkedVoucher.id}
                </Link>
              </div>
              <div className="flex items-center justify-between py-2 border-b md:flex-col md:items-start md:justify-start md:border-0">
                <span className="text-xs text-muted-foreground">Type</span>
                <Badge variant="outline" className="capitalize text-xs">
                  {linkedVoucher.type}
                </Badge>
              </div>
              <div className="flex items-center justify-between py-2 border-b md:flex-col md:items-start md:justify-start md:border-0">
                <span className="text-xs text-muted-foreground">Date</span>
                <span className="font-medium">{linkedVoucher.date}</span>
              </div>
              <div className="flex items-center justify-between py-2 md:flex-col md:items-start md:justify-start">
                <span className="text-xs text-muted-foreground">Amount</span>
                <span className="font-bold">{'\u20B9'}{linkedVoucher.amount.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Linked Account */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <IndianRupee className="w-4 h-4 text-primary" />
            Linked Account
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center justify-between py-2 border-b md:flex-col md:items-start md:justify-start md:border-0">
              <span className="text-xs text-muted-foreground">Account Name</span>
              <Link href={`/ledgers/${accountCode}`} className="font-medium hover:text-primary hover:underline">
                {transaction.account}
              </Link>
            </div>
            <div className="flex items-center justify-between py-2 border-b md:flex-col md:items-start md:justify-start md:border-0">
              <span className="text-xs text-muted-foreground">Account Type</span>
              <Badge variant="outline" className="capitalize text-xs">{accountType}</Badge>
            </div>
            <div className="flex items-center justify-between py-2 md:flex-col md:items-start md:justify-start">
              <span className="text-xs text-muted-foreground">Current Balance</span>
              <span className="font-bold text-lg">{'\u20B9'}{accountBalance.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Person / Payee */}
      {personInfo && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <User className="w-4 h-4 text-primary" />
              {personInfo.type === 'buyer' ? 'Buyer' : personInfo.type === 'vendor' ? 'Vendor' : 'Person'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-muted/50">
                <User className="w-6 h-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <Link
                  href={personInfo.type === 'buyer' ? `/buyers/${personInfo.id}` : personInfo.type === 'vendor' ? `/vendors/${personInfo.id}` : `/employees/${personInfo.id}`}
                  className="text-lg font-semibold hover:text-primary hover:underline"
                >
                  {personInfo.name}
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Related Transactions */}
      {relatedTransactions.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-primary" />
              Related Transactions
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
                {relatedTransactions.map((t) => (
                  <TableRow key={t.id} className="hover:bg-muted/30 cursor-pointer" onClick={() => router.push(`/transactions/${t.id}`)}>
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
    </div>
  );
}
