'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { mockAccounts, mockTransactions } from '@/lib/mock-data';
import { PageLoader } from '@/components/ui/page-loader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { BookOpen, Search, IndianRupee, ArrowUpRight, ArrowDownRight, Download, Printer, Plus, Scale, FileText, TrendingUp, TrendingDown, Eye, CreditCard as Edit, ArrowLeft, LayoutGrid, List } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

const typeColors: Record<string, string> = {
  asset: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400',
  liability: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400',
  income: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  expense: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  equity: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-950/30 dark:text-slate-400',
};

const typeBadgeColors: Record<string, string> = {
  asset: 'bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400',
  liability: 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400',
  income: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400',
  expense: 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400',
  equity: 'bg-slate-100 text-slate-700 dark:bg-slate-950/40 dark:text-slate-400',
};

export default function LedgersPage() {
  const [initialLoading, setInitialLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);
  const [activeTab, setActiveTab] = useState('chart-of-accounts');
  const [selectedAccount, setSelectedAccount] = useState('Cash');
  const [viewMode, setViewMode] = useState<'list' | 'add'>('list');
  const [newAccount, setNewAccount] = useState({ code: '', name: '', type: 'asset' });
  const [coaDisplayMode, setCoadisplayMode] = useState<'card' | 'table'>('card');
  const [glDisplayMode, setGlDisplayMode] = useState<'card' | 'table'>('card');
  const [tbDisplayMode, setTbDisplayMode] = useState<'card' | 'table'>('card');

  const accounts = mockAccounts;
  const transactions = mockTransactions;

  const filtered = accounts.filter((a) => {
    const matchSearch =
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.code.includes(search);
    const matchType = typeFilter === 'all' || a.type === typeFilter;
    return matchSearch && matchType;
  });

  const totalAssets = accounts
    .filter((a) => a.type === 'asset')
    .reduce((s, a) => s + a.balance, 0);
  const totalLiabilities = accounts
    .filter((a) => a.type === 'liability')
    .reduce((s, a) => s + a.balance, 0);
  const totalIncome = accounts
    .filter((a) => a.type === 'income')
    .reduce((s, a) => s + a.balance, 0);
  const totalExpense = accounts
    .filter((a) => a.type === 'expense')
    .reduce((s, a) => s + a.balance, 0);
  const totalEquity = accounts
    .filter((a) => a.type === 'equity')
    .reduce((s, a) => s + a.balance, 0);

  // General Ledger computations
  const accountTransactions = transactions.filter(
    (t) => t.account === selectedAccount
  );
  let runningBalance = 0;
  const ledgerEntries = accountTransactions.map((t) => {
    if (t.debit > 0) runningBalance += t.debit;
    if (t.credit > 0) runningBalance -= t.credit;
    // For asset/expense accounts, debit increases; for liability/income/equity, credit increases
    return { ...t, runningBalance: t.balance };
  });

  // Trial Balance
  const trialBalanceData = accounts.map((a) => {
    if (a.type === 'asset' || a.type === 'expense') {
      return { account: a.name, code: a.code, debit: a.balance, credit: 0 };
    }
    return { account: a.name, code: a.code, debit: 0, credit: a.balance };
  });
  const totalDebit = trialBalanceData.reduce((s, t) => s + t.debit, 0);
  const totalCredit = trialBalanceData.reduce((s, t) => s + t.credit, 0);

  // P&L
  const incomeAccounts = accounts.filter((a) => a.type === 'income');
  const expenseAccounts = accounts.filter((a) => a.type === 'expense');
  const totalIncomePL = incomeAccounts.reduce((s, a) => s + a.balance, 0);
  const totalExpensePL = expenseAccounts.reduce((s, a) => s + a.balance, 0);
  const netPL = totalIncomePL - totalExpensePL;

  const plChartData = [
    ...incomeAccounts.map((a) => ({
      name: a.name,
      income: a.balance,
      expense: 0,
    })),
    ...expenseAccounts.map((a) => ({
      name: a.name,
      income: 0,
      expense: a.balance,
    })),
  ];

  // Balance Sheet
  const assetAccounts = accounts.filter((a) => a.type === 'asset');
  const liabilityAccounts = accounts.filter((a) => a.type === 'liability');
  const equityAccounts = accounts.filter((a) => a.type === 'equity');

  const handleAddAccount = () => {
    setViewMode('add');
  };

  const handleSaveAccount = () => {
    setViewMode('list');
    setNewAccount({ code: '', name: '', type: 'asset' });
  };

  if (viewMode === 'add') {
    return (
      <div className="space-y-6 animate-fade-in">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => setViewMode('list')}>
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Add New Account
            </h1>
            <p className="text-muted-foreground">Create a new account in the chart of accounts</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Account Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Account Code</Label>
                <Input
                  placeholder="e.g. 1500"
                  value={newAccount.code}
                  onChange={(e) =>
                    setNewAccount({ ...newAccount, code: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Account Name</Label>
                <Input
                  placeholder="e.g. Fixed Deposits"
                  value={newAccount.name}
                  onChange={(e) =>
                    setNewAccount({ ...newAccount, name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Account Type</Label>
                <Select
                  value={newAccount.type}
                  onValueChange={(v) =>
                    setNewAccount({ ...newAccount, type: v })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="asset">Asset</SelectItem>
                    <SelectItem value="liability">Liability</SelectItem>
                    <SelectItem value="income">Income</SelectItem>
                    <SelectItem value="expense">Expense</SelectItem>
                    <SelectItem value="equity">Equity</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setViewMode('list')}>
                Cancel
              </Button>
              <Button onClick={handleSaveAccount}>
                <Plus className="w-4 h-4 mr-2" />
                Add Account
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-full space-y-6 animate-fade-in">
      {initialLoading && <PageLoader />}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Ledgers & Accounts
          </h1>
          <p className="text-muted-foreground">
            Chart of accounts, ledgers, and financial reports
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Printer className="w-4 h-4 mr-2" />
            Print
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button onClick={handleAddAccount}>
            <Plus className="w-4 h-4 mr-2" />
            New Account
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Assets</p>
            <p className="text-lg font-bold text-blue-600">
              {'\u20B9'}
              {(totalAssets / 100000).toFixed(1)}L
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Liabilities</p>
            <p className="text-lg font-bold text-rose-600">
              {'\u20B9'}
              {(totalLiabilities / 100000).toFixed(1)}L
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Income</p>
            <p className="text-lg font-bold text-emerald-600">
              {'\u20B9'}
              {(totalIncome / 100000).toFixed(1)}L
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Expenses</p>
            <p className="text-lg font-bold text-amber-600">
              {'\u20B9'}
              {(totalExpense / 100000).toFixed(1)}L
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Net Profit</p>
            <p
              className={`text-lg font-bold ${
                netPL >= 0 ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {'\u20B9'}
              {(netPL / 100000).toFixed(1)}L
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="chart-of-accounts">Chart of Accounts</TabsTrigger>
          <TabsTrigger value="general-ledger">General Ledger</TabsTrigger>
          <TabsTrigger value="trial-balance">Trial Balance</TabsTrigger>
          <TabsTrigger value="pnl">Profit & Loss</TabsTrigger>
          <TabsTrigger value="balance-sheet">Balance Sheet</TabsTrigger>
        </TabsList>

        {/* CHART OF ACCOUNTS */}
        <TabsContent value="chart-of-accounts" className="mt-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search accounts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="asset">Asset</SelectItem>
                <SelectItem value="liability">Liability</SelectItem>
                <SelectItem value="income">Income</SelectItem>
                <SelectItem value="expense">Expense</SelectItem>
                <SelectItem value="equity">Equity</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex items-center border rounded-lg">
              <Button variant={coaDisplayMode === 'card' ? 'secondary' : 'ghost'} size="icon" className="rounded-r-none" onClick={() => setCoadisplayMode('card')}>
                <LayoutGrid className="w-4 h-4" />
              </Button>
              <Button variant={coaDisplayMode === 'table' ? 'secondary' : 'ghost'} size="icon" className="rounded-l-none" onClick={() => setCoadisplayMode('table')}>
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
          {coaDisplayMode === 'card' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((account) => (
              <Card key={account.code} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-base"><Link href={`/ledgers/${account.code}`} className="hover:text-primary hover:underline">{account.name}</Link></h3>
                      <p className="text-xs font-mono text-muted-foreground">{account.code}</p>
                    </div>
                    <Badge
                      className={`${typeBadgeColors[account.type]} border-0 text-xs`}
                      variant="outline"
                    >
                      {account.type}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t">
                    <span className="text-sm text-muted-foreground">Balance</span>
                    <span className="font-semibold text-lg">
                      {'\u20B9'}{account.balance.toLocaleString()}
                    </span>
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
                      <TableHead className="text-xs font-medium">Code</TableHead>
                      <TableHead className="text-xs font-medium">Name</TableHead>
                      <TableHead className="text-xs font-medium">Type</TableHead>
                      <TableHead className="text-xs font-medium text-right">Balance</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((account) => (
                      <TableRow key={account.code}>
                        <TableCell className="font-mono text-sm">{account.code}</TableCell>
                        <TableCell className="font-medium text-sm"><Link href={`/ledgers/${account.code}`} className="hover:text-primary hover:underline">{account.name}</Link></TableCell>
                        <TableCell><Badge className={`${typeBadgeColors[account.type]} border-0 text-xs`} variant="outline">{account.type}</Badge></TableCell>
                        <TableCell className="text-sm text-right font-semibold">{'\u20B9'}{account.balance.toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* GENERAL LEDGER */}
        <TabsContent value="general-ledger" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  General Ledger - {selectedAccount}
                </CardTitle>
                <Select
                  value={selectedAccount}
                  onValueChange={setSelectedAccount}
                >
                  <SelectTrigger className="w-[200px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts.map((a) => (
                      <SelectItem key={a.code} value={a.name}>
                        {a.code} - {a.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="flex items-center border rounded-lg">
                  <Button variant={glDisplayMode === 'card' ? 'secondary' : 'ghost'} size="icon" className="rounded-r-none" onClick={() => setGlDisplayMode('card')}>
                    <LayoutGrid className="w-4 h-4" />
                  </Button>
                  <Button variant={glDisplayMode === 'table' ? 'secondary' : 'ghost'} size="icon" className="rounded-l-none" onClick={() => setGlDisplayMode('table')}>
                    <List className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {accountTransactions.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  No transactions found for this account.
                </div>
              ) : (
              glDisplayMode === 'card' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {ledgerEntries.map((entry, i) => (
                    <Card key={i} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">{entry.date}</span>
                          <span className="text-xs font-mono text-muted-foreground">{entry.project || '-'}</span>
                        </div>
                        <p className="text-sm font-medium mb-3">{entry.particular}</p>
                        <div className="grid grid-cols-3 gap-2 pt-2 border-t text-center">
                          <div>
                            <p className="text-xs text-muted-foreground">Debit</p>
                            <p className="text-sm font-medium text-rose-600">
                              {entry.debit ? '\u20B9' + entry.debit.toLocaleString() : '-'}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Credit</p>
                            <p className="text-sm font-medium text-emerald-600">
                              {entry.credit ? '\u20B9' + entry.credit.toLocaleString() : '-'}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Balance</p>
                            <p className="text-sm font-bold">
                              {'\u20B9'}{entry.runningBalance.toLocaleString()}
                            </p>
                          </div>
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
                          <TableHead className="text-xs font-medium">Date</TableHead>
                          <TableHead className="text-xs font-medium">Particular</TableHead>
                          <TableHead className="text-xs font-medium">Project</TableHead>
                          <TableHead className="text-xs font-medium text-right">Debit</TableHead>
                          <TableHead className="text-xs font-medium text-right">Credit</TableHead>
                          <TableHead className="text-xs font-medium text-right">Balance</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {ledgerEntries.map((entry, i) => (
                          <TableRow key={i}>
                            <TableCell className="text-sm">{entry.date}</TableCell>
                            <TableCell className="font-medium text-sm">{entry.particular}</TableCell>
                            <TableCell className="text-sm">{entry.project || '-'}</TableCell>
                            <TableCell className="text-sm text-right font-medium text-rose-600">{entry.debit ? '\u20B9' + entry.debit.toLocaleString() : '-'}</TableCell>
                            <TableCell className="text-sm text-right font-medium text-emerald-600">{entry.credit ? '\u20B9' + entry.credit.toLocaleString() : '-'}</TableCell>
                            <TableCell className="text-sm text-right font-bold">{'\u20B9'}{entry.runningBalance.toLocaleString()}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TRIAL BALANCE */}
        <TabsContent value="trial-balance" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Scale className="w-4 h-4" />
                  Trial Balance - May 2025
                </CardTitle>
                <Badge
                  variant="outline"
                  className={`text-xs ${
                    totalDebit === totalCredit
                      ? 'text-emerald-600 border-emerald-200'
                      : 'text-rose-600 border-rose-200'
                  }`}
                >
                  {totalDebit === totalCredit
                    ? 'Balanced'
                    : 'Difference: \u20B9' +
                      Math.abs(totalDebit - totalCredit).toLocaleString()}
                </Badge>
                <div className="flex items-center border rounded-lg">
                  <Button variant={tbDisplayMode === 'card' ? 'secondary' : 'ghost'} size="icon" className="rounded-r-none" onClick={() => setTbDisplayMode('card')}>
                    <LayoutGrid className="w-4 h-4" />
                  </Button>
                  <Button variant={tbDisplayMode === 'table' ? 'secondary' : 'ghost'} size="icon" className="rounded-l-none" onClick={() => setTbDisplayMode('table')}>
                    <List className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {tbDisplayMode === 'card' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {trialBalanceData.map((t) => (
                  <Card key={t.code} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-sm"><Link href={`/ledgers/${t.code}`} className="hover:text-primary hover:underline">{t.account}</Link></h3>
                          <p className="text-xs font-mono text-muted-foreground">{t.code}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-2 border-t text-center">
                        <div>
                          <p className="text-xs text-muted-foreground">Debit</p>
                          <p className="text-sm font-medium text-rose-600">
                            {t.debit ? '\u20B9' + t.debit.toLocaleString() : '-'}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Credit</p>
                          <p className="text-sm font-medium text-emerald-600">
                            {t.credit ? '\u20B9' + t.credit.toLocaleString() : '-'}
                          </p>
                        </div>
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
                          <TableHead className="text-xs font-medium">Code</TableHead>
                          <TableHead className="text-xs font-medium">Account</TableHead>
                          <TableHead className="text-xs font-medium text-right">Debit</TableHead>
                          <TableHead className="text-xs font-medium text-right">Credit</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {trialBalanceData.map((t) => (
                          <TableRow key={t.code}>
                            <TableCell className="font-mono text-sm">{t.code}</TableCell>
                            <TableCell className="font-medium text-sm"><Link href={`/ledgers/${t.code}`} className="hover:text-primary hover:underline">{t.account}</Link></TableCell>
                            <TableCell className="text-sm text-right font-medium text-rose-600">{t.debit ? '\u20B9' + t.debit.toLocaleString() : '-'}</TableCell>
                            <TableCell className="text-sm text-right font-medium text-emerald-600">{t.credit ? '\u20B9' + t.credit.toLocaleString() : '-'}</TableCell>
                          </TableRow>
                        ))}
                        <TableRow className="bg-muted/50 font-bold">
                          <TableCell colSpan={2} className="text-sm">Total</TableCell>
                          <TableCell className="text-sm text-right text-rose-600">{'\u20B9'}{totalDebit.toLocaleString()}</TableCell>
                          <TableCell className="text-sm text-right text-emerald-600">{'\u20B9'}{totalCredit.toLocaleString()}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}
              <div className="mt-4 pt-3 border-t flex items-center justify-around">
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">Total Debit</p>
                  <p className="text-lg font-bold text-rose-600">{'\u20B9'}{totalDebit.toLocaleString()}</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">Total Credit</p>
                  <p className="text-lg font-bold text-emerald-600">{'\u20B9'}{totalCredit.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* PROFIT & LOSS */}
        <TabsContent value="pnl" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  Profit & Loss Statement
                </CardTitle>
                <CardDescription>For the period ending May 2025</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Particular</TableHead>
                      <TableHead className="text-right">
                        Amount ({'\u20B9'})
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow className="bg-emerald-50/50 dark:bg-emerald-950/10">
                      <TableCell
                        colSpan={2}
                        className="font-semibold text-emerald-700 dark:text-emerald-400"
                      >
                        <ArrowUpRight className="w-4 h-4 inline mr-1" />
                        Income
                      </TableCell>
                    </TableRow>
                    {incomeAccounts.map((a) => (
                      <TableRow key={a.code}>
                        <TableCell className="pl-8"><Link href={`/ledgers/${a.code}`} className="hover:text-primary hover:underline">{a.name}</Link></TableCell>
                        <TableCell className="text-right">
                          {'\u20B9'}
                          {a.balance.toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="font-semibold">
                      <TableCell>Total Income</TableCell>
                      <TableCell className="text-right text-emerald-600">
                        {'\u20B9'}
                        {totalIncomePL.toLocaleString()}
                      </TableCell>
                    </TableRow>
                    <TableRow className="bg-rose-50/50 dark:bg-rose-950/10">
                      <TableCell
                        colSpan={2}
                        className="font-semibold text-rose-700 dark:text-rose-400"
                      >
                        <ArrowDownRight className="w-4 h-4 inline mr-1" />
                        Expenses
                      </TableCell>
                    </TableRow>
                    {expenseAccounts.map((a) => (
                      <TableRow key={a.code}>
                        <TableCell className="pl-8"><Link href={`/ledgers/${a.code}`} className="hover:text-primary hover:underline">{a.name}</Link></TableCell>
                        <TableCell className="text-right">
                          {'\u20B9'}
                          {a.balance.toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="font-semibold">
                      <TableCell>Total Expenses</TableCell>
                      <TableCell className="text-right text-rose-600">
                        {'\u20B9'}
                        {totalExpensePL.toLocaleString()}
                      </TableCell>
                    </TableRow>
                    <TableRow className="bg-muted/50 font-bold text-lg">
                      <TableCell>
                        Net {netPL >= 0 ? 'Profit' : 'Loss'}
                      </TableCell>
                      <TableCell
                        className={`text-right ${
                          netPL >= 0 ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {netPL >= 0 ? '' : '('}
                        {'\u20B9'}
                        {Math.abs(netPL).toLocaleString()}
                        {netPL >= 0 ? '' : ')'}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingDown className="w-4 h-4" />
                  Income vs Expense
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={plChartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      className="stroke-muted"
                    />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                      angle={-20}
                      textAnchor="end"
                      height={60}
                    />
                    <YAxis
                      tickFormatter={(v) => `${(v / 100000).toFixed(0)}L`}
                      tick={{
                        fill: 'hsl(var(--muted-foreground))',
                        fontSize: 11,
                      }}
                    />
                    <Tooltip
                      formatter={(value: number) => [
                        '\u20B9' + (value / 100000).toFixed(1) + 'L',
                        '',
                      ]}
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend />
                    <Bar
                      dataKey="income"
                      fill="hsl(142, 64%, 36%)"
                      name="Income"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="expense"
                      fill="hsl(0, 72%, 51%)"
                      name="Expense"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* BALANCE SHEET */}
        <TabsContent value="balance-sheet" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Scale className="w-4 h-4" />
                Balance Sheet - As on May 2025
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="grid grid-cols-1 md:grid-cols-2">
                <div className="border-r">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-blue-50/50 dark:bg-blue-950/10">
                        <TableHead className="text-blue-700 dark:text-blue-400 font-semibold">
                          Assets
                        </TableHead>
                        <TableHead className="text-right text-blue-700 dark:text-blue-400 font-semibold">
                          Amount
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {assetAccounts.map((a) => (
                        <TableRow key={a.code}>
                          <TableCell className="pl-6"><Link href={`/ledgers/${a.code}`} className="hover:text-primary hover:underline">{a.name}</Link></TableCell>
                          <TableCell className="text-right">
                            {'\u20B9'}
                            {a.balance.toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow className="font-bold bg-muted/50">
                        <TableCell>Total Assets</TableCell>
                        <TableCell className="text-right">
                          {'\u20B9'}
                          {totalAssets.toLocaleString()}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
                <div>
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-rose-50/50 dark:bg-rose-950/10">
                        <TableHead className="text-rose-700 dark:text-rose-400 font-semibold">
                          Liabilities & Equity
                        </TableHead>
                        <TableHead className="text-right text-rose-700 dark:text-rose-400 font-semibold">
                          Amount
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {liabilityAccounts.map((a) => (
                        <TableRow key={a.code}>
                          <TableCell className="pl-6"><Link href={`/ledgers/${a.code}`} className="hover:text-primary hover:underline">{a.name}</Link></TableCell>
                          <TableCell className="text-right">
                            {'\u20B9'}
                            {a.balance.toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow>
                        <TableCell
                          colSpan={2}
                          className="font-semibold text-xs text-muted-foreground pl-6 pt-4"
                        >
                          Equity
                        </TableCell>
                      </TableRow>
                      {equityAccounts.map((a) => (
                        <TableRow key={a.code}>
                          <TableCell className="pl-6"><Link href={`/ledgers/${a.code}`} className="hover:text-primary hover:underline">{a.name}</Link></TableCell>
                          <TableCell className="text-right">
                            {'\u20B9'}
                            {a.balance.toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow className="font-bold bg-muted/50">
                        <TableCell>Total Liabilities & Equity</TableCell>
                        <TableCell className="text-right">
                          {'\u20B9'}
                          {(totalLiabilities + totalEquity).toLocaleString()}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
