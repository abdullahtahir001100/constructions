'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageLoader } from '@/components/ui/page-loader';
import { ArrowLeft, Chrome as Home, ChevronRight, Printer, Download, MapPin, Calendar, DollarSign, Users } from 'lucide-react';
import { mockProjects, mockPlots, mockTransactions, mockEmployees, mockAccounts } from '@/lib/mock-data';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

// ---------- Color Maps ----------

const statusColors: Record<string, string> = {
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  completed: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400',
  'on-hold': 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400',
};

const plotStatusColors: Record<string, string> = {
  sold: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  available: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400',
  reserved: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  'under-construction': 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/30 dark:text-purple-400',
};

// ---------- Helpers ----------

function generateBuyerId(name: string): string {
  const seed = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return `BUY-${String(seed % 1000).padStart(3, '0')}`;
}

function getLedgerCode(accountName: string): string {
  const acct = mockAccounts.find((a) => a.name === accountName);
  return acct?.code ?? '0000';
}

function getProgressColor(progress: number) {
  if (progress > 80) return 'hsl(142, 64%, 36%)';
  if (progress > 50) return 'hsl(210, 72%, 36%)';
  return 'hsl(38, 92%, 50%)';
}

function formatINR(amount: number): string {
  return '\u20B9' + amount.toLocaleString('en-IN');
}

// ---------- Component ----------

export default function ProjectDetailPage() {
  const params = useParams();
  const [initialLoading, setInitialLoading] = useState(true);
  const [plotDisplayMode, setPlotDisplayMode] = useState<'card' | 'table'>('card');

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const id = params.id as string;
  const project = useMemo(() => mockProjects.find((p) => p.id === id), [id]);

  // Filter plots by project
  const projectPlots = useMemo(() => {
    if (!project) return [];
    return mockPlots.filter((p) => p.projectId === project.id);
  }, [project]);

  // Filter transactions by project name
  const projectTransactions = useMemo(() => {
    if (!project) return [];
    return mockTransactions.filter((t) => t.project === project.name);
  }, [project]);

  // Team: employees from Engineering and Management departments
  const projectTeam = useMemo(() => {
    return mockEmployees.filter(
      (e) => e.department === 'Engineering' || e.department === 'Management'
    );
  }, []);

  // Expense breakdown (mock: Material 45%, Labour 30%, Overhead 25%)
  const spentPercent = 60 + Math.round((parseInt(id) * 3) % 20);
  const spentAmount = project ? Math.round(project.budget * (spentPercent / 100)) : 0;
  const remainingAmount = project ? project.budget - spentAmount : 0;

  const expenseBreakdown = [
    { name: 'Material', percent: 45, color: '#3b82f6' },
    { name: 'Labour', percent: 30, color: '#f59e0b' },
    { name: 'Overhead', percent: 25, color: '#8b5cf6' },
  ];

  const expenseChartData = expenseBreakdown.map((e) => ({
    name: e.name,
    value: Math.round(spentAmount * (e.percent / 100)),
    color: e.color,
  }));

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadCSV = () => {
    if (!project) return;
    const headers = 'Number,Area,Rate,Price,Status,Facing,BookedBy\n';
    const rows = projectPlots.map((p) =>
      `${p.number},${p.area},${p.rate},${p.price},${p.status},${p.facing},"${p.bookedBy}"`
    ).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.name.replace(/\s+/g, '_')}_plots.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPDF = () => {
    window.print();
  };

  // Not found state
  if (!project) {
    return (
      <div className="max-w-full animate-fade-in space-y-6">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Link href="/projects">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />Back to Projects
            </Button>
          </Link>
        </div>
        <Card>
          <CardContent className="p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <MapPin className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">Project Not Found</h2>
                <p className="text-muted-foreground mt-1">No project found with ID: {id}</p>
              </div>
              <Link href="/projects">
                <Button variant="outline">Return to Projects</Button>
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
        <Link href="/projects" className="hover:text-primary hover:underline">Projects</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-foreground font-medium">{project.name}</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 no-print">
        <div className="flex items-center gap-4">
          <Link href="/projects">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />Back
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">{project.name}</h1>
              <Badge variant="outline" className="font-mono text-xs">{project.code}</Badge>
              <Badge className={statusColors[project.status]} variant="outline">
                {project.status}
              </Badge>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />{project.location}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />{project.startDate} to {project.endDate}
              </span>
            </div>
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
                <p className="text-xs text-muted-foreground">Budget</p>
                <p className="text-lg font-bold">{'\u20B9'}{(project.budget / 10000000).toFixed(1)} Cr</p>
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
                <p className="text-xs text-muted-foreground">Spent</p>
                <p className="text-lg font-bold text-rose-600">{'\u20B9'}{(spentAmount / 10000000).toFixed(1)} Cr</p>
              </div>
              <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/30">
                <DollarSign className="w-5 h-5 text-rose-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Remaining</p>
                <p className="text-lg font-bold text-emerald-600">{'\u20B9'}{(remainingAmount / 10000000).toFixed(1)} Cr</p>
              </div>
              <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
                <DollarSign className="w-5 h-5 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Progress</p>
                <p className="text-lg font-bold">{project.progress}%</p>
              </div>
              <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30">
                <Users className="w-5 h-5 text-amber-600" />
              </div>
            </div>
            <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${project.progress}%`,
                  backgroundColor: getProgressColor(project.progress),
                }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Plots Section */}
      <Card className="print-area">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <CardTitle className="text-base flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              Plots ({projectPlots.length})
            </CardTitle>
            <div className="flex items-center border rounded-lg no-print">
              <Button
                variant={plotDisplayMode === 'card' ? 'secondary' : 'ghost'}
                size="icon"
                className="rounded-r-none h-8 w-8"
                onClick={() => setPlotDisplayMode('card')}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
              </Button>
              <Button
                variant={plotDisplayMode === 'table' ? 'secondary' : 'ghost'}
                size="icon"
                className="rounded-l-none h-8 w-8"
                onClick={() => setPlotDisplayMode('table')}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {projectPlots.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              No plots found for this project.
            </div>
          ) : plotDisplayMode === 'card' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {projectPlots.map((plot) => (
                <Card key={plot.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-base">Plot {plot.number}</h3>
                        <p className="text-xs text-muted-foreground">
                          {plot.dimensions} &middot; {plot.facing} facing
                        </p>
                      </div>
                      <Badge className={plotStatusColors[plot.status] || 'bg-slate-50 text-slate-700 border-slate-200'} variant="outline">
                        {plot.status}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-3 border-t text-sm">
                      <div>
                        <p className="text-xs text-muted-foreground">Area</p>
                        <p className="font-medium">{plot.area} sqft</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Rate</p>
                        <p className="font-medium">{'\u20B9'}{plot.rate.toLocaleString('en-IN')}/sqft</p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-xs text-muted-foreground">Price</p>
                        <p className="font-semibold text-base">{'\u20B9'}{plot.price.toLocaleString('en-IN')}</p>
                      </div>
                      {plot.bookedBy && (
                        <div className="col-span-2">
                          <p className="text-xs text-muted-foreground">Booked By</p>
                          <Link
                            href={`/buyers/${generateBuyerId(plot.bookedBy)}`}
                            className="font-medium text-sm hover:text-primary hover:underline"
                          >
                            {plot.bookedBy}
                          </Link>
                        </div>
                      )}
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
                    <th className="text-xs font-medium text-left p-2">Number</th>
                    <th className="text-xs font-medium text-right p-2">Area</th>
                    <th className="text-xs font-medium text-left p-2">Status</th>
                    <th className="text-xs font-medium text-right p-2">Price</th>
                    <th className="text-xs font-medium text-left p-2">Booked By</th>
                  </tr>
                </thead>
                <tbody>
                  {projectPlots.map((plot) => (
                    <tr key={plot.id} className="border-b hover:bg-muted/30 transition-colors">
                      <td className="p-2 font-medium">{plot.number}</td>
                      <td className="p-2 text-right">{plot.area} sqft</td>
                      <td className="p-2">
                        <Badge className={plotStatusColors[plot.status] || 'bg-slate-50 text-slate-700 border-slate-200'} variant="outline">
                          {plot.status}
                        </Badge>
                      </td>
                      <td className="p-2 text-right font-medium">{'\u20B9'}{plot.price.toLocaleString('en-IN')}</td>
                      <td className="p-2">
                        {plot.bookedBy ? (
                          <Link
                            href={`/buyers/${generateBuyerId(plot.bookedBy)}`}
                            className="hover:text-primary hover:underline"
                          >
                            {plot.bookedBy}
                          </Link>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Expenses Section */}
      <Card className="print-area">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-primary" />
            Expense Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Progress bars */}
            <div className="space-y-4">
              {expenseBreakdown.map((e) => (
                <div key={e.name}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="font-medium">{e.name}</span>
                    <span className="text-muted-foreground">{e.percent}% ({'\u20B9'}{Math.round(spentAmount * (e.percent / 100)).toLocaleString('en-IN')})</span>
                  </div>
                  <div className="h-3 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${e.percent}%`, backgroundColor: e.color }}
                    />
                  </div>
                </div>
              ))}
              <div className="pt-3 border-t">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold">Total Spent</span>
                  <span className="font-bold text-rose-600">{'\u20B9'}{spentAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex items-center justify-between text-sm mt-1">
                  <span className="font-semibold">Budget</span>
                  <span className="font-bold">{'\u20B9'}{project.budget.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
            {/* Horizontal BarChart with Cell colors */}
            <div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={expenseChartData} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    type="number"
                    tickFormatter={(v) => `${(v / 100000).toFixed(0)}L`}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    width={80}
                  />
                  <Tooltip
                    formatter={(value: number) => [formatINR(value), 'Amount']}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="value" name="Amount" radius={[0, 4, 4, 0]}>
                    {expenseChartData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Team Section */}
      {projectTeam.length > 0 && (
        <Card className="print-area">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              Team
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {projectTeam.map((emp) => (
                <Card key={emp.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                        {emp.firstName[0]}{emp.lastName[0]}
                      </div>
                      <div>
                        <Link
                          href={`/employees/${emp.id}`}
                          className="font-semibold text-sm hover:text-primary hover:underline"
                        >
                          {emp.firstName} {emp.lastName}
                        </Link>
                        <p className="text-xs text-muted-foreground">{emp.designation}</p>
                        <p className="text-xs text-muted-foreground">{emp.department}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Transactions */}
      {projectTransactions.length > 0 && (
        <Card className="print-area">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              Recent Transactions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-xs font-medium text-left p-2">Date</th>
                    <th className="text-xs font-medium text-left p-2">Account</th>
                    <th className="text-xs font-medium text-left p-2">Particular</th>
                    <th className="text-xs font-medium text-right p-2">Debit</th>
                    <th className="text-xs font-medium text-right p-2">Credit</th>
                    <th className="text-xs font-medium text-right p-2">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {projectTransactions.map((t) => (
                    <tr key={t.id} className="border-b hover:bg-muted/30 transition-colors">
                      <td className="p-2 whitespace-nowrap">{t.date}</td>
                      <td className="p-2">
                        <Link
                          href={`/ledgers/${getLedgerCode(t.account)}`}
                          className="font-medium hover:text-primary hover:underline"
                        >
                          {t.account}
                        </Link>
                      </td>
                      <td className="p-2 text-muted-foreground">{t.particular}</td>
                      <td className="p-2 text-right font-medium text-rose-600">
                        {t.debit ? '\u20B9' + t.debit.toLocaleString('en-IN') : '-'}
                      </td>
                      <td className="p-2 text-right font-medium text-emerald-600">
                        {t.credit ? '\u20B9' + t.credit.toLocaleString('en-IN') : '-'}
                      </td>
                      <td className="p-2 text-right font-bold">
                        {'\u20B9'}{t.balance.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
