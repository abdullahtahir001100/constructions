'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageLoader } from '@/components/ui/page-loader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, IndianRupee, HardHat, UserCheck, UserX, Clock, Timer, Wallet, CreditCard, TriangleAlert as AlertTriangle, ArrowDownUp, Calendar, TrendingDown, TrendingUp } from 'lucide-react';
import { mockLabour, mockAdvances, mockAttendance, mockProjects, mockVendors } from '@/lib/mock-data';

const getProjectId = (name: string) => mockProjects.find(p => p.name === name)?.id || '';
const getVendorId = (name: string) => mockVendors.find(v => v.name === name)?.id || '';

const tradeColors: Record<string, string> = {
  mason: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/30 dark:text-orange-400',
  carpenter: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  electrician: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400',
  plumber: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/30 dark:text-teal-400',
  painter: 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/30 dark:text-pink-400',
  helper: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-950/30 dark:text-slate-400',
  barbender: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400',
  operator: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  welder: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/30 dark:text-violet-400',
  other: 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-950/30 dark:text-gray-400',
};

type TransactionType = 'wage' | 'advance' | 'deduction';

interface Transaction {
  id: string;
  date: string;
  type: TransactionType;
  description: string;
  amount: number;
  debit: boolean;
  balance: number;
}

const typeConfig: Record<TransactionType, { label: string; color: string; icon: React.ElementType }> = {
  wage: { label: 'Wage', color: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400', icon: CreditCard },
  advance: { label: 'Advance', color: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400', icon: ArrowDownUp },
  deduction: { label: 'Deduction', color: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400', icon: AlertTriangle },
};

function generateMockTransactions(labour: typeof mockLabour[0], personAdvances: typeof mockAdvances): Transaction[] {
  const transactions: Transaction[] = [];
  let balance = 0;
  let txId = 1;

  // Generate weekly wage payments for last 8 weeks
  for (let week = 7; week >= 0; week--) {
    const weekDate = new Date();
    weekDate.setDate(weekDate.getDate() - week * 7);
    const dateStr = weekDate.toISOString().split('T')[0];
    const workingDays = 5 + (week % 3); // 5-7 working days per week
    const wageAmount = workingDays * labour.dailyWage;

    balance += wageAmount;
    transactions.push({
      id: `TX-${String(txId++).padStart(3, '0')}`,
      date: dateStr,
      type: 'wage',
      description: `Weekly Wage - ${workingDays} days @ ${'\u20B9'}${labour.dailyWage}/day`,
      amount: wageAmount,
      debit: false,
      balance,
    });
  }

  // Add advance entries from mockAdvances
  personAdvances.forEach((adv) => {
    balance -= adv.amount;
    transactions.push({
      id: `TX-${String(txId++).padStart(3, '0')}`,
      date: adv.date,
      type: 'advance',
      description: `Advance - ${adv.notes || 'Payment'}`,
      amount: adv.amount,
      debit: true,
      balance,
    });

    // Add monthly deduction entries for the advance
    if (adv.monthlyDeduction > 0) {
      const dedDate = new Date(adv.deductionStart);
      for (let m = 0; m < 3; m++) {
        const dedDateStr = new Date(dedDate.getTime() + m * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        balance -= adv.monthlyDeduction;
        transactions.push({
          id: `TX-${String(txId++).padStart(3, '0')}`,
          date: dedDateStr,
          type: 'deduction',
          description: `Advance Recovery - ${'\u20B9'}${adv.monthlyDeduction}/month`,
          amount: adv.monthlyDeduction,
          debit: true,
          balance,
        });
      }
    }
  });

  // Add a random deduction
  balance -= 200;
  transactions.push({
    id: `TX-${String(txId++).padStart(3, '0')}`,
    date: '2026-04-15',
    type: 'deduction',
    description: 'Tool Damage Penalty',
    amount: 200,
    debit: true,
    balance,
  });

  // Sort by date descending
  transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return transactions;
}

function generateAttendanceStats(): { present: number; absent: number; halfDay: number; overtime: number; totalDays: number } {
  // Generate mock 30-day attendance stats
  const present = 18 + Math.floor(Math.random() * 5);
  const halfDay = 1 + Math.floor(Math.random() * 3);
  const overtime = 2 + Math.floor(Math.random() * 4);
  const absent = 30 - present - halfDay - overtime;
  return { present, absent, halfDay, overtime, totalDays: 30 };
}

export default function LabourLedgerPage() {
  const params = useParams();
  const router = useRouter();
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const id = params.id as string;
  const labourer = mockLabour.find((l) => l.id === id);
  const personAdvances = mockAdvances.filter((a) => a.labourId === id);

  const transactions = useMemo(() => {
    if (!labourer) return [];
    return generateMockTransactions(labourer, personAdvances);
  }, [labourer, personAdvances]);

  const attendanceStats = useMemo(() => generateAttendanceStats(), []);

  if (!labourer) {
    return (
      <div className="max-w-full animate-fade-in space-y-6">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push('/labour')}>
            <ArrowLeft className="w-4 h-4 mr-2" />Back to Labour
          </Button>
        </div>
        <Card>
          <CardContent className="p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">Labour Not Found</h2>
                <p className="text-muted-foreground mt-1">No labourer found with ID: {id}</p>
              </div>
              <Button variant="outline" onClick={() => router.push('/labour')}>
                Return to Labour List
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const workingDays = attendanceStats.present + attendanceStats.halfDay * 0.5 + attendanceStats.overtime;
  const totalWagesPaid = Math.round(workingDays * labourer.dailyWage);
  const totalAdvances = personAdvances.reduce((sum, a) => sum + a.amount, 0);
  const totalDeductions = transactions.filter((t) => t.debit && t.type === 'deduction').reduce((sum, t) => sum + t.amount, 0);
  const netPaid = totalWagesPaid - totalAdvances - totalDeductions;

  return (
    <div className="max-w-full animate-fade-in space-y-6">
      {initialLoading && <PageLoader />}

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push('/labour')}>
            <ArrowLeft className="w-4 h-4 mr-2" />Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{labourer.firstName} {labourer.lastName}</h1>
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <span className="font-mono">{labourer.id}</span>
              <span>&middot;</span>
              <Badge className={tradeColors[labourer.trade] || tradeColors.other} variant="outline">{labourer.trade}</Badge>
              <span>&middot;</span>
              <span>{labourer.project ? <Link href={`/projects/${getProjectId(labourer.project)}`} className="hover:text-primary hover:underline">{labourer.project}</Link> : 'Unassigned'}</span>
              <span>&middot;</span>
              <Badge variant={labourer.status === 'active' ? 'default' : 'secondary'} className={`text-xs ${labourer.status === 'active' ? 'bg-emerald-600' : ''}`}>
                {labourer.status}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-emerald-600" />
              <div>
                <p className="text-xl font-bold">{'\u20B9'}{totalWagesPaid.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Total Wages Paid</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <ArrowDownUp className="w-4 h-4 text-amber-600" />
              <div>
                <p className="text-xl font-bold">{'\u20B9'}{totalAdvances.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Total Advances</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-rose-600" />
              <div>
                <p className="text-xl font-bold">{'\u20B9'}{totalDeductions.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Total Deductions</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-blue-600" />
              <div>
                <p className="text-xl font-bold">{'\u20B9'}{netPaid.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Net Paid</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Labour Profile Card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Labour Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <HardHat className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Trade</p>
                <p className="font-medium capitalize">{labourer.trade}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Daily Wage</p>
                <p className="font-medium">{'\u20B9'}{labourer.dailyWage.toLocaleString()}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Timer className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">OT Rate / hr</p>
                <p className="font-medium">{'\u20B9'}{labourer.overtimeRate.toLocaleString()}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Project</p>
                <p className="font-medium">{labourer.project ? <Link href={`/projects/${getProjectId(labourer.project)}`} className="hover:text-primary hover:underline">{labourer.project}</Link> : 'Unassigned'}</p>
              </div>
            </div>
          </div>
          <Separator className="my-4" />
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Phone</p>
              <p className="font-medium">{labourer.phone}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Contractor</p>
              <p className="font-medium">{labourer.contractor ? (getVendorId(labourer.contractor) ? <Link href={`/vendors/${getVendorId(labourer.contractor)}`} className="hover:text-primary hover:underline">{labourer.contractor}</Link> : labourer.contractor) : 'Direct'}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Aadhaar</p>
              <p className="font-medium">{labourer.aadhaar || 'Not provided'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Attendance Summary */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Attendance Summary (Last 30 Days)</CardTitle>
            <p className="text-sm text-muted-foreground">{workingDays.toFixed(0)} working days</p>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/20">
              <UserCheck className="w-5 h-5 text-emerald-600" />
              <div>
                <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">{attendanceStats.present}</p>
                <p className="text-xs text-emerald-600 dark:text-emerald-500">Present</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/20">
              <UserX className="w-5 h-5 text-rose-600" />
              <div>
                <p className="text-2xl font-bold text-rose-700 dark:text-rose-400">{attendanceStats.absent}</p>
                <p className="text-xs text-rose-600 dark:text-rose-500">Absent</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/20">
              <Clock className="w-5 h-5 text-amber-600" />
              <div>
                <p className="text-2xl font-bold text-amber-700 dark:text-amber-400">{attendanceStats.halfDay}</p>
                <p className="text-xs text-amber-600 dark:text-amber-500">Half Day</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/20">
              <Timer className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">{attendanceStats.overtime}</p>
                <p className="text-xs text-blue-600 dark:text-blue-500">Overtime</p>
              </div>
            </div>
          </div>

          {/* Attendance Bar */}
          <div className="mt-4">
            <div className="flex rounded-full overflow-hidden h-3 bg-muted">
              <div className="bg-emerald-500" style={{ width: `${(attendanceStats.present / 30) * 100}%` }} />
              <div className="bg-amber-500" style={{ width: `${(attendanceStats.halfDay / 30) * 100}%` }} />
              <div className="bg-blue-500" style={{ width: `${(attendanceStats.overtime / 30) * 100}%` }} />
              <div className="bg-rose-500" style={{ width: `${(attendanceStats.absent / 30) * 100}%` }} />
            </div>
            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-emerald-500" />Present</div>
              <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-amber-500" />Half Day</div>
              <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-500" />Overtime</div>
              <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-rose-500" />Absent</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transaction History */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Transaction History</CardTitle>
            <p className="text-sm text-muted-foreground">{transactions.length} transactions</p>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {transactions.map((tx) => {
              const config = typeConfig[tx.type];
              const Icon = config.icon;
              return (
                <Card key={tx.id} className="border hover:shadow-sm transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge className={config.color} variant="outline">
                          <Icon className="w-3 h-3 mr-1" />
                          {config.label}
                        </Badge>
                        <span className="text-xs text-muted-foreground font-mono">{tx.id}</span>
                      </div>
                    </div>
                    <p className="text-sm font-medium mb-1">{tx.description}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-muted-foreground">{tx.date}</span>
                      <div className="text-right">
                        <p className={`text-sm font-bold ${tx.debit ? 'text-rose-600' : 'text-emerald-600'}`}>
                          {tx.debit ? '-' : '+'}{'\u20B9'}{tx.amount.toLocaleString()}
                        </p>
                        <p className="text-xs text-muted-foreground">Balance: {'\u20B9'}{tx.balance.toLocaleString()}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
