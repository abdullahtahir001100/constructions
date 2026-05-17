'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageLoader } from '@/components/ui/page-loader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Building2, MapPin, Users, Receipt, HardHat, TrendingUp, TrendingDown, DollarSign, ArrowUpRight, ArrowDownRight, Activity, Clock, IndianRupee, Chrome as Home, ChevronRight } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const kpiData = [
  {
    title: 'Active Projects',
    value: '12',
    change: '+2',
    trend: 'up',
    icon: Building2,
    color: 'text-blue-600',
    bg: 'bg-blue-50 dark:bg-blue-950/30',
    href: '/projects',
  },
  {
    title: 'Total Plots',
    value: '348',
    change: '+24',
    trend: 'up',
    icon: MapPin,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50 dark:bg-emerald-950/30',
    href: '/plots',
  },
  {
    title: 'Employees',
    value: '156',
    change: '+8',
    trend: 'up',
    icon: Users,
    color: 'text-amber-600',
    bg: 'bg-amber-50 dark:bg-amber-950/30',
    href: '/employees',
  },
  {
    title: 'Pending Vouchers',
    value: '23',
    change: '-5',
    trend: 'down',
    icon: Receipt,
    color: 'text-rose-600',
    bg: 'bg-rose-50 dark:bg-rose-950/30',
    href: '/vouchers',
  },
  {
    title: 'Active Labour',
    value: '420',
    change: '+32',
    trend: 'up',
    icon: HardHat,
    color: 'text-teal-600',
    bg: 'bg-teal-50 dark:bg-teal-950/30',
    href: '/labour',
  },
  {
    title: 'Revenue (MTD)',
    value: '\u20B924.5L',
    change: '+12%',
    trend: 'up',
    icon: IndianRupee,
    color: 'text-green-600',
    bg: 'bg-green-50 dark:bg-green-950/30',
    href: '/reports',
  },
];

const expenseData = [
  { month: 'Jan', materials: 450000, labour: 280000, overhead: 120000 },
  { month: 'Feb', materials: 520000, labour: 310000, overhead: 135000 },
  { month: 'Mar', materials: 480000, labour: 295000, overhead: 128000 },
  { month: 'Apr', materials: 610000, labour: 340000, overhead: 145000 },
  { month: 'May', materials: 570000, labour: 320000, overhead: 138000 },
  { month: 'Jun', materials: 640000, labour: 360000, overhead: 152000 },
];

const paymentData = [
  { name: 'Received', value: 1850000 },
  { name: 'Pending', value: 620000 },
  { name: 'Overdue', value: 180000 },
];

const COLORS = ['hsl(160, 60%, 38%)', 'hsl(38, 92%, 50%)', 'hsl(0, 72%, 51%)'];

const projectProgress = [
  { id: '1', name: 'Sunrise Towers', progress: 78, status: 'On Track' },
  { id: '2', name: 'Green Valley Phase 2', progress: 45, status: 'In Progress' },
  { id: '3', name: 'Metro Heights', progress: 92, status: 'Near Complete' },
  { id: '4', name: 'Lake View Residency', progress: 23, status: 'Early Stage' },
  { id: '5', name: 'Royal Enclave', progress: 65, status: 'On Track' },
];

const recentActivities = [
  { action: 'Voucher #PV-0042 created', time: '5 min ago', type: 'voucher', href: '/vouchers' },
  { action: 'Plot A-12 booked by Suresh Kumar', time: '15 min ago', type: 'plot', href: '/plots' },
  { action: 'Labour attendance marked for Site B', time: '30 min ago', type: 'labour', href: '/labour' },
  { action: 'Purchase Order #PO-0156 approved', time: '1 hr ago', type: 'po', href: '/purchase-orders' },
  { action: 'Employee Rajesh transferred to Project C', time: '2 hrs ago', type: 'employee', href: '/employees' },
  { action: 'Meal tracking updated for Sunrise site', time: '3 hrs ago', type: 'meal', href: '/meals' },
];

export default function DashboardPage() {
  const [initialLoading, setInitialLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="space-y-6">
      {initialLoading && <PageLoader />}

      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1 text-sm text-muted-foreground">
        <Link href="/dashboard" className="flex items-center gap-1 hover:text-foreground transition-colors">
          <Home className="w-4 h-4" />
          Home
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-foreground font-medium">Dashboard</span>
      </nav>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Overview of your construction operations</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            <Clock className="w-3 h-3 mr-1" />
            Last updated: Just now
          </Badge>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpiData.map((kpi) => (
          <Link key={kpi.title} href={kpi.href}>
            <Card className="cursor-pointer hover:shadow-lg transition-all duration-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-2 rounded-lg ${kpi.bg}`}>
                    <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
                  </div>
                  <div className={`flex items-center text-xs font-medium ${kpi.trend === 'up' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {kpi.trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {kpi.change}
                  </div>
                </div>
                <div className="text-2xl font-bold">{kpi.value}</div>
                <p className="text-xs text-muted-foreground mt-1">{kpi.title}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Expense Breakdown Chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Monthly Expense Breakdown</CardTitle>
              <Badge variant="secondary" className="text-xs">Last 6 months</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div
              onClick={() => router.push('/transactions')}
              style={{ cursor: 'pointer' }}
            >
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={expenseData}>
                <defs>
                  <linearGradient id="colorMaterials" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(210, 72%, 36%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(210, 72%, 36%)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorLabour" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(160, 60%, 38%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(160, 60%, 38%)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorOverhead" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(38, 92%, 50%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(38, 92%, 50%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v) => `${(v / 100000).toFixed(0)}L`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                  formatter={(value: number) => [`\u20B9${(value / 100000).toFixed(1)}L`, '']}
                />
                <Area type="monotone" dataKey="materials" stroke="hsl(210, 72%, 36%)" fillOpacity={1} fill="url(#colorMaterials)" name="Materials" />
                <Area type="monotone" dataKey="labour" stroke="hsl(160, 60%, 38%)" fillOpacity={1} fill="url(#colorLabour)" name="Labour" />
                <Area type="monotone" dataKey="overhead" stroke="hsl(38, 92%, 50%)" fillOpacity={1} fill="url(#colorOverhead)" name="Overhead" />
              </AreaChart>
            </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Payment Status Pie */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Payment Status</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={paymentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                  onClick={(_data: any, index: number) => {
                    const entry = paymentData[index];
                    if (entry?.name === 'Received') router.push('/vouchers?type=receipt');
                    else if (entry?.name === 'Pending') router.push('/vouchers?status=pending');
                    else if (entry?.name === 'Overdue') router.push('/vouchers');
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  {paymentData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [`\u20B9${(value / 100000).toFixed(1)}L`, '']}
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-2">
              {paymentData.map((item, i) => (
                <div key={item.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                    <span className="text-muted-foreground">{item.name}</span>
                  </div>
                  <span className="font-medium">{'\u20B9'}{(item.value / 100000).toFixed(1)}L</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Project Progress */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Project Progress</CardTitle>
              <Link href="/projects">
                <Button variant="ghost" size="sm" className="text-xs">
                  View All <ArrowUpRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {projectProgress.map((project) => (
              <Link key={project.id} href={`/projects/${project.id}`}>
                <div className="space-y-2 cursor-pointer hover:bg-muted/50 rounded-md p-2 -m-2 transition-colors">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{project.name}</span>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={project.progress > 80 ? 'default' : project.progress > 50 ? 'secondary' : 'outline'}
                        className="text-[10px]"
                      >
                        {project.status}
                      </Badge>
                      <span className="text-muted-foreground w-10 text-right">{project.progress}%</span>
                    </div>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${project.progress}%`,
                        backgroundColor:
                          project.progress > 80
                            ? 'hsl(142, 64%, 36%)'
                            : project.progress > 50
                            ? 'hsl(210, 72%, 36%)'
                            : 'hsl(38, 92%, 50%)',
                      }}
                    />
                  </div>
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
              <Link href="/transactions">
                <Button variant="ghost" size="sm" className="text-xs">
                  View All <ArrowUpRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity, i) => (
                <Link key={i} href={activity.href}>
                  <div className="flex items-start gap-3 cursor-pointer hover:bg-muted/50 rounded-md p-2 -m-2 transition-colors">
                    <div className="mt-1">
                      <Activity className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">{activity.action}</p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {[
              { label: 'New Voucher', icon: Receipt, href: '/vouchers' },
              { label: 'Add Employee', icon: Users, href: '/employees' },
              { label: 'New Plot', icon: MapPin, href: '/plots' },
              { label: 'Mark Attendance', icon: HardHat, href: '/labour' },
              { label: 'Meal Entry', icon: Activity, href: '/meals' },
              { label: 'Create PO', icon: Building2, href: '/purchase-orders' },
            ].map((action) => (
              <Button
                key={action.label}
                variant="outline"
                className="h-auto py-4 flex flex-col items-center gap-2 hover:bg-primary/5 hover:border-primary/20 transition-colors"
                asChild
              >
                <Link href={action.href}>
                  <action.icon className="w-5 h-5 text-muted-foreground" />
                  <span className="text-xs">{action.label}</span>
                </Link>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
