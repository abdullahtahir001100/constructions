'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { PageLoader } from '@/components/ui/page-loader';
import { ArrowLeft, Chrome as Home, ChevronRight, Printer, Download, TrendingUp, TrendingDown, DollarSign, ChartBar as BarChart3 } from 'lucide-react';
import { mockAccounts, mockTransactions, mockVouchers, mockProjects } from '@/lib/mock-data';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// ---------- Color Maps ----------

const typeColors: Record<string, string> = {
  asset: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400',
  liability: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400',
  income: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  expense: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  equity: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/30 dark:text-purple-400',
};

const voucherTypeColors: Record<string, string> = {
  payment: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400',
  receipt: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  journal: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400',
  contra: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
};

const voucherStatusColors: Record<string, string> = {
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  pending: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400',
  draft: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-950/30 dark:text-slate-400',
};

// ---------- Helpers ----------

function getLedgerCode(accountName: string): string {
  const acct = mockAccounts.find((a) => a.name === accountName);
  return acct?.code ?? '0000';
}

function getProjectId(projectName: string): string {
  const project = mockProjects.find((p) => p.name === projectName);
  return project?.id ?? '';
}

// ---------- Component ----------

export default function LedgerAccountDetailPage() {
  const params = useParams();
  const [initialLoading, setInitialLoading] = useState(true);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [displayMode, setDisplayMode] = useState<'card' | 'table'>('table');

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const id = params.id as string;
  const account = useMemo(() => mockAccounts.find((a) => a.code === id), [id]);

  // Filter transactions for this account
  const accountTransactions = useMemo(() => {
    if (!account) return [];
    let filtered = mockTransactions.filter((t) => t.account === account.name);
    if (dateFrom) {
      filtered = filtered.filter((t) => t.date >= dateFrom);
    }
    if (dateTo) {
      filtered = filtered.filter((t) => t.date <= dateTo);
    }
    return filtered;
  }, [account, dateFrom, dateTo]);

  // Filter vouchers containing this account
  const accountVouchers = useMemo(() => {
    if (!account) return [];
    return mockVouchers.filter((v) =>
      v.items.some((item) => item.account === account.name)
    );
  }, [account]);

  // Related accounts of same type
  const relatedAccounts = useMemo(() => {
    if (!account) return [];
    return mockAccounts.filter((a) => a.type === account.type && a.code !== account.code);
  }, [account]);

  // Summary calculations
  const totalDebits = useMemo(() => accountTransactions.reduce((s, t) => s + t.debit, 0), [accountTransactions]);
  const totalCredits = useMemo(() => accountTransactions.reduce((s, t) => s + t.credit, 0), [accountTransactions]);
  const netBalance = totalDebits - totalCredits;
  const transactionCount = accountTransactions.length;

  // Monthly summary chart data (mock last 6 months)
  const monthlyData = useMemo(() => {
    const months = ['Dec 2024', 'Jan 2025', 'Feb 2025', 'Mar 2025', 'Apr 2025', 'May 2025'];
    const acctBalance = account?.balance ?? 0;
    const baseDebit = account?.type === 'asset' || account?.type === 'expense' ? acctBalance / 6 : acctBalance / 12;
    const baseCredit = account?.type === 'liability' || account?.type === 'income' || account?.type === 'equity' ? acctBalance / 6 : acctBalance / 12;
    return months.map((month, i) => ({
      month,
      debit: Math.round((baseDebit * (0.7 + Math.random() * 0.6)) / 1000) * 1000,
      credit: Math.round((baseCredit * (0.7 + Math.random() * 0.6)) / 1000) * 1000,
    }));
  }, [account]);

  const handleClearDates = () => {
    setDateFrom('');
    setDateTo('');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadCSV = () => {
    if (!account) return;
    const headers = 'Date,Particular,Debit,Credit,Balance,Project\n';
    const rows = accountTransactions.map((t) =>
      `${t.date},"${t.particular}",${t.debit},${t.credit},${t.balance},"${t.project}"`
    ).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${account.name.replace(/\s+/g, '_')}_ledger.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPDF = () => {
    window.print();
  };

  // Not found state
  if (!account) {
    return (
      <div className="max-w-full animate-fade-in space-y-6">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Link href="/ledgers">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />Back to Ledgers
            </Button>
          </Link>
        </div>
        <Card>
          <CardContent className="p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <BarChart3 className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">Account Not Found</h2>
                <p className="text-muted-foreground mt-1">No account found with code: {id}</p>
              </div>
              <Link href="/ledgers">
                <Button variant="outline">Return to Ledgers</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-full animate-fade-in space-y-6">
      {initialLoading && <PageLoader />}

      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/dashboard" className="hover:text-primary hover:underline flex items-center gap-1">
          <Home className="w-3.5 h-3.5" />Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/ledgers" className="hover:text-primary hover:underline">Ledgers</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-foreground font-medium">{account.name}</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 no-print">
        <div className="flex items-center gap-4">
          <Link href="/ledgers">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />Back
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">{account.name}</h1>
              <Badge variant="outline" className="font-mono text-xs">{account.code}</Badge>
              <Badge className={typeColors[account.type]} variant="outline">
                {account.type}
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm mt-1">
              Current Balance: <span className="font-semibold text-foreground">{'\u20B9'}{account.balance.toLocaleString('en-IN')}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-2" />Print
          </Button>
          <Button variant="outline" size="sm" onClick={handleDownloadPDF}>
            <Download className="w-4 h-4 mr-2" />PDF
          </Button>
          <Button variant="outline" size="sm" onClick={handleDownloadCSV}>
            <Download className="w-4 h-4 mr-2" />CSV
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 print-area">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Debits</p>
                <p className="text-xl font-bold text-rose-600">{'\u20B9'}{totalDebits.toLocaleString('en-IN')}</p>
              </div>
              <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/30">
                <TrendingUp className="w-5 h-5 text-rose-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Credits</p>
                <p className="text-xl font-bold text-emerald-600">{'\u20B9'}{totalCredits.toLocaleString('en-IN')}</p>
              </div>
              <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
                <TrendingDown className="w-5 h-5 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Net Balance</p>
                <p className={`text-xl font-bold ${netBalance >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {'\u20B9'}{Math.abs(netBalance).toLocaleString('en-IN')}
                  {netBalance < 0 && ' Cr'}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/30">
                <DollarSign className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Transaction Count</p>
                <p className="text-xl font-bold">{transactionCount}</p>
              </div>
              <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30">
                <BarChart3 className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transaction History Section */}
      <Card className="print-area">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary" />
              Transaction History
            </CardTitle>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <Input
                  type="date"
                  placeholder="From"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-36 text-xs"
                />
                <span className="text-muted-foreground text-xs">to</span>
                <Input
                  type="date"
                  placeholder="To"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-36 text-xs"
                />
                <Button variant="outline" size="sm" onClick={() => {}} className="text-xs">
                  Apply
                </Button>
                {(dateFrom || dateTo) && (
                  <Button variant="ghost" size="sm" onClick={handleClearDates} className="text-xs">
                    Clear
                  </Button>
                )}
              </div>
              <div className="flex items-center border rounded-lg no-print">
                <Button
                  variant={displayMode === 'card' ? 'secondary' : 'ghost'}
                  size="icon"
                  className="rounded-r-none h-8 w-8"
                  onClick={() => setDisplayMode('card')}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                </Button>
                <Button
                  variant={displayMode === 'table' ? 'secondary' : 'ghost'}
                  size="icon"
                  className="rounded-l-none h-8 w-8"
                  onClick={() => setDisplayMode('table')}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {accountTransactions.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              No transactions found for this account.
            </div>
          ) : displayMode === 'card' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {accountTransactions.map((t) => (
                <Card key={t.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">{t.date}</span>
                      {t.project && (
                        <Link
                          href={`/projects/${getProjectId(t.project)}`}
                          className="text-xs font-mono text-muted-foreground hover:text-primary hover:underline"
                        >
                          {t.project}
                        </Link>
                      )}
                    </div>
                    <p className="text-sm font-medium mb-3">{t.particular}</p>
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t text-center">
                      <div>
                        <p className="text-xs text-muted-foreground">Debit</p>
                        <p className="text-sm font-medium text-rose-600">
                          {t.debit ? '\u20B9' + t.debit.toLocaleString('en-IN') : '-'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Credit</p>
                        <p className="text-sm font-medium text-emerald-600">
                          {t.credit ? '\u20B9' + t.credit.toLocaleString('en-IN') : '-'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Balance</p>
                        <p className="text-sm font-bold">
                          {'\u20B9'}{t.balance.toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-xs font-medium text-left p-2">Date</th>
                    <th className="text-xs font-medium text-left p-2">Particular</th>
                    <th className="text-xs font-medium text-right p-2">Debit</th>
                    <th className="text-xs font-medium text-right p-2">Credit</th>
                    <th className="text-xs font-medium text-right p-2">Balance</th>
                    <th className="text-xs font-medium text-left p-2">Project</th>
                  </tr>
                </thead>
                <tbody>
                  {accountTransactions.map((t) => (
                    <tr key={t.id} className="border-b hover:bg-muted/30 transition-colors">
                      <td className="p-2 whitespace-nowrap">{t.date}</td>
                      <td className="p-2">
                        {t.particular}
                        {/* Show related account names as clickable links */}
                        {mockTransactions
                          .filter((rt) => rt.particular === t.particular && rt.account !== account.name)
                          .map((rt, idx) => (
                            <span key={idx}> &middot; </span>
                          ))}
                      </td>
                      <td className="p-2 text-right font-medium text-rose-600">
                        {t.debit ? '\u20B9' + t.debit.toLocaleString('en-IN') : '-'}
                      </td>
                      <td className="p-2 text-right font-medium text-emerald-600">
                        {t.credit ? '\u20B9' + t.credit.toLocaleString('en-IN') : '-'}
                      </td>
                      <td className="p-2 text-right font-bold">
                        {'\u20B9'}{t.balance.toLocaleString('en-IN')}
                      </td>
                      <td className="p-2">
                        {t.project ? (
                          <Link
                            href={`/projects/${getProjectId(t.project)}`}
                            className="text-xs font-mono hover:text-primary hover:underline"
                          >
                            {t.project}
                          </Link>
                        ) : (
                          <span className="text-xs text-muted-foreground">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-muted/30 font-semibold">
                    <td className="p-2" colSpan={2}>Total</td>
                    <td className="p-2 text-right text-rose-600">{'\u20B9'}{totalDebits.toLocaleString('en-IN')}</td>
                    <td className="p-2 text-right text-emerald-600">{'\u20B9'}{totalCredits.toLocaleString('en-IN')}</td>
                    <td className="p-2 text-right" colSpan={2}></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
          {/* Show clickable related account names */}
          {accountTransactions.length > 0 && (
            <div className="mt-4 pt-3 border-t">
              <p className="text-xs text-muted-foreground mb-2">Related Accounts:</p>
              <div className="flex flex-wrap gap-2">
                {Array.from(new Set(
                  mockTransactions
                    .filter((t) =>
                      accountTransactions.some((at) => at.particular === t.particular) && t.account !== account.name
                    )
                    .map((t) => t.account)
                )).map((accountName) => (
                  <Link
                    key={accountName}
                    href={`/ledgers/${getLedgerCode(accountName)}`}
                    className="text-xs px-2 py-1 rounded-md border hover:bg-muted transition-colors hover:text-primary hover:underline"
                  >
                    {accountName}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Voucher History Section */}
      {accountVouchers.length > 0 && (
        <Card className="print-area">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Voucher History
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-xs font-medium text-left p-2">Voucher ID</th>
                    <th className="text-xs font-medium text-left p-2">Type</th>
                    <th className="text-xs font-medium text-left p-2">Date</th>
                    <th className="text-xs font-medium text-right p-2">Amount</th>
                    <th className="text-xs font-medium text-left p-2">Status</th>
                    <th className="text-xs font-medium text-left p-2">Payee</th>
                  </tr>
                </thead>
                <tbody>
                  {accountVouchers.map((v) => (
                    <tr key={v.id} className="border-b hover:bg-muted/30 transition-colors">
                      <td className="p-2">
                        <Link href={`/vouchers/${v.id}`} className="font-mono text-sm hover:text-primary hover:underline">
                          {v.id}
                        </Link>
                      </td>
                      <td className="p-2">
                        <Badge className={voucherTypeColors[v.type]} variant="outline" style={{ textTransform: 'capitalize' }}>
                          {v.type}
                        </Badge>
                      </td>
                      <td className="p-2 whitespace-nowrap">{v.date}</td>
                      <td className="p-2 text-right font-medium">{'\u20B9'}{v.amount.toLocaleString('en-IN')}</td>
                      <td className="p-2">
                        <Badge className={voucherStatusColors[v.status]} variant="outline" style={{ textTransform: 'capitalize' }}>
                          {v.status}
                        </Badge>
                      </td>
                      <td className="p-2">{v.payee || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Related Accounts Section */}
      {relatedAccounts.length > 0 && (
        <Card className="print-area">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
              Related Accounts ({account.type})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {relatedAccounts.map((ra) => (
                <Link
                  key={ra.code}
                  href={`/ledgers/${ra.code}`}
                  className="block"
                >
                  <Card className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-sm">{ra.name}</p>
                          <p className="text-xs font-mono text-muted-foreground">{ra.code}</p>
                        </div>
                        <p className="font-semibold text-sm">{'\u20B9'}{ra.balance.toLocaleString('en-IN')}</p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Monthly Summary Chart */}
      <Card className="print-area">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-primary" />
            Monthly Summary (Last 6 Months)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="month"
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
              />
              <YAxis
                tickFormatter={(v) => `${(v / 100000).toFixed(0)}L`}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
              />
              <Tooltip
                formatter={(value: number) => ['\u20B9' + value.toLocaleString('en-IN'), '']}
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="debit" fill="hsl(0, 72%, 51%)" name="Debit" radius={[4, 4, 0, 0]} />
              <Bar dataKey="credit" fill="hsl(142, 64%, 36%)" name="Credit" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
