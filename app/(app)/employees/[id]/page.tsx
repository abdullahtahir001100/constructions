'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PageLoader } from '@/components/ui/page-loader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, IndianRupee, Building2, Briefcase, Mail, Calendar, TrendingDown, TrendingUp, Clock, Wallet, CreditCard, Gift, TriangleAlert as AlertTriangle, ArrowDownUp, ArrowRightLeft } from 'lucide-react';
import { mockEmployees } from '@/lib/mock-data';

const statusColors: Record<string, string> = {
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  inactive: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-950/30 dark:text-slate-400',
  'on-leave': 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  terminated: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400',
};

type TransactionType = 'salary' | 'bonus' | 'deduction' | 'advance';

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
  salary: { label: 'Salary', color: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400', icon: CreditCard },
  bonus: { label: 'Bonus', color: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400', icon: Gift },
  deduction: { label: 'Deduction', color: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400', icon: AlertTriangle },
  advance: { label: 'Advance', color: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400', icon: ArrowDownUp },
};

function generateMockTransactions(emp: typeof mockEmployees[0]): Transaction[] {
  const netSalary = emp.salary.basic + emp.salary.hra + emp.salary.da + emp.salary.allowances - emp.salary.deductions;
  const transactions: Transaction[] = [];
  let balance = 0;
  let txId = 1;

  // Generate 12 months of salary payments
  for (let month = 4; month >= 0; month--) {
    const date = new Date(2026, 4 - month, 1);
    const dateStr = date.toISOString().split('T')[0];

    // Salary credit
    balance += netSalary;
    transactions.push({
      id: `TX-${String(txId++).padStart(3, '0')}`,
      date: dateStr,
      type: 'salary',
      description: `Monthly Salary - ${date.toLocaleString('default', { month: 'long', year: 'numeric' })}`,
      amount: netSalary,
      debit: false,
      balance,
    });

    // Deductions
    balance -= emp.salary.deductions;
    transactions.push({
      id: `TX-${String(txId++).padStart(3, '0')}`,
      date: dateStr,
      type: 'deduction',
      description: `PF, ESI & TDS Deductions - ${date.toLocaleString('default', { month: 'long', year: 'numeric' })}`,
      amount: emp.salary.deductions,
      debit: true,
      balance,
    });
  }

  // Add a bonus entry
  balance += 15000;
  transactions.push({
    id: `TX-${String(txId++).padStart(3, '0')}`,
    date: '2026-03-15',
    type: 'bonus',
    description: 'Performance Bonus - Q4 2025',
    amount: 15000,
    debit: false,
    balance,
  });

  // Add an advance payment
  balance -= 20000;
  transactions.push({
    id: `TX-${String(txId++).padStart(3, '0')}`,
    date: '2026-02-10',
    type: 'advance',
    description: 'Salary Advance - Emergency',
    amount: 20000,
    debit: true,
    balance,
  });

  // Add another deduction
  balance -= 2500;
  transactions.push({
    id: `TX-${String(txId++).padStart(3, '0')}`,
    date: '2026-01-20',
    type: 'deduction',
    description: 'Late Attendance Penalty',
    amount: 2500,
    debit: true,
    balance,
  });

  // Sort by date descending
  transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return transactions;
}

export default function EmployeeLedgerPage() {
  const params = useParams();
  const router = useRouter();
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const id = params.id as string;
  const employee = mockEmployees.find((e) => e.id === id);

  const transactions = useMemo(() => {
    if (!employee) return [];
    return generateMockTransactions(employee);
  }, [employee]);

  if (!employee) {
    return (
      <div className="max-w-full animate-fade-in space-y-6">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push('/employees')}>
            <ArrowLeft className="w-4 h-4 mr-2" />Back to Employees
          </Button>
        </div>
        <Card>
          <CardContent className="p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">Employee Not Found</h2>
                <p className="text-muted-foreground mt-1">No employee found with ID: {id}</p>
              </div>
              <Button variant="outline" onClick={() => router.push('/employees')}>
                Return to Employees List
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const netSalary = employee.salary.basic + employee.salary.hra + employee.salary.da + employee.salary.allowances - employee.salary.deductions;
  const totalSalaryPaid = netSalary * 12;
  const totalDeductions = transactions.filter((t) => t.debit && t.type === 'deduction').reduce((sum, t) => sum + t.amount, 0);
  const totalAdvances = transactions.filter((t) => t.debit && t.type === 'advance').reduce((sum, t) => sum + t.amount, 0);
  const netPaid = totalSalaryPaid - totalDeductions - totalAdvances;
  const pendingDues = totalAdvances - 5000; // mock some remaining dues

  return (
    <div className="max-w-full animate-fade-in space-y-6">
      {initialLoading && <PageLoader />}

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push('/employees')}>
            <ArrowLeft className="w-4 h-4 mr-2" />Back
          </Button>
          <Link href={`/employees/reassign?employee=${employee.id}`}>
            <Button variant="outline" size="sm">
              <ArrowRightLeft className="w-4 h-4 mr-2" />Reassign
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarFallback className="text-lg bg-primary/10 text-primary font-bold">
                {employee.firstName[0]}{employee.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{employee.firstName} {employee.lastName}</h1>
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <span className="font-mono">{employee.id}</span>
                <span>&middot;</span>
                <span>{employee.designation}</span>
                <span>&middot;</span>
                <span><Link href="/employees/departments" className="hover:text-primary hover:underline">{employee.department}</Link></span>
                <Badge className={statusColors[employee.status]} variant="outline">{employee.status.replace('-', ' ')}</Badge>
              </div>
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
                <p className="text-xl font-bold">{'\u20B9'}{totalSalaryPaid.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Total Salary Paid</p>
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
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600" />
              <div>
                <p className="text-xl font-bold">{'\u20B9'}{Math.max(0, pendingDues).toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Pending Dues</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Employee Profile Card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Employee Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Email</p>
                <span className="font-medium">{employee.email}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Department</p>
                <Link href="/employees/departments" className="font-medium hover:text-primary hover:underline">{employee.department}</Link>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Designation</p>
                <p className="font-medium">{employee.designation}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Date of Joining</p>
                <p className="font-medium">{employee.doj}</p>
              </div>
            </div>
          </div>
          <Separator className="my-4" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Basic Pay</p>
              <p className="font-medium">{'\u20B9'}{employee.salary.basic.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">HRA</p>
              <p className="font-medium">{'\u20B9'}{employee.salary.hra.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">DA + Allowances</p>
              <p className="font-medium">{'\u20B9'}{(employee.salary.da + employee.salary.allowances).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Net Salary / Month</p>
              <p className="font-bold text-emerald-600">{'\u20B9'}{netSalary.toLocaleString()}</p>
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
