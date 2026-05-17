'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PageLoader } from '@/components/ui/page-loader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ChartBar as BarChart3, Download, Printer, Calendar, Building2, IndianRupee, Users, HardHat, Package, MapPin, TrendingUp, FileText, ChartPie as PieChartIcon, Eye, ArrowLeft, Search, LayoutGrid, List, Filter, ArrowUpDown, TriangleAlert as AlertTriangle } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  LineChart,
  Line,
  PieChart as RechartsPie,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import { toast } from 'sonner';
import Link from 'next/link';
import { mockProjects, mockEmployees, mockLabour, mockPlots, mockVendors, mockDepartments, mockDesignations } from '@/lib/mock-data';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ViewMode = 'list' | 'report';
type DisplayMode = 'card' | 'table';

interface ReportDef {
  id: string;
  name: string;
  description: string;
  category: string;
  categoryColor: string;
}

interface DownloadFormat {
  label: string;
  ext: string;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const downloadFormats: DownloadFormat[] = [
  { label: 'Excel (.xlsx)', ext: 'xlsx' },
  { label: 'PDF', ext: 'pdf' },
  { label: 'Word (.docx)', ext: 'docx' },
  { label: 'CSV', ext: 'csv' },
];

const COLORS = ['hsl(210, 72%, 36%)', 'hsl(142, 64%, 36%)', 'hsl(38, 92%, 50%)', 'hsl(0, 72%, 51%)', 'hsl(280, 64%, 36%)', 'hsl(180, 64%, 36%)'];

const categoryOptions = [
  { value: 'all', label: 'All Categories' },
  { value: 'Financial', label: 'Financial' },
  { value: 'Project', label: 'Project' },
  { value: 'Workforce', label: 'Workforce' },
  { value: 'Labour', label: 'Labour' },
  { value: 'Material', label: 'Material' },
  { value: 'Site', label: 'Site' },
  { value: 'Vendor', label: 'Vendor' },
  { value: 'Booking', label: 'Booking' },
];

const categoryColorMap: Record<string, string> = {
  Financial: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  Project: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  Workforce: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  Labour: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  Material: 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300',
  Site: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300',
  Vendor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
  Booking: 'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300',
};

const reports: ReportDef[] = [
  { id: 'pnl', name: 'Profit & Loss Statement', description: 'Revenue vs expenses for a selected period with monthly breakdown', category: 'Financial', categoryColor: categoryColorMap['Financial'] },
  { id: 'balance-sheet', name: 'Balance Sheet', description: 'Assets, liabilities, and equity snapshot', category: 'Financial', categoryColor: categoryColorMap['Financial'] },
  { id: 'cash-flow', name: 'Cash Flow Statement', description: 'Cash inflows and outflows analysis', category: 'Financial', categoryColor: categoryColorMap['Financial'] },
  { id: 'project-cost', name: 'Project Cost Report', description: 'Material, labour, and overhead costs per project', category: 'Project', categoryColor: categoryColorMap['Project'] },
  { id: 'plot-sales', name: 'Plot Sales Report', description: 'Sold, available, and reserved plots summary', category: 'Project', categoryColor: categoryColorMap['Project'] },
  { id: 'salary-disbursement', name: 'Salary Disbursement Report', description: 'Monthly salary breakdown and payouts', category: 'Workforce', categoryColor: categoryColorMap['Workforce'] },
  { id: 'labour-attendance', name: 'Labour Attendance Report', description: 'Daily attendance summary and stats', category: 'Labour', categoryColor: categoryColorMap['Labour'] },
  { id: 'material-stock', name: 'Material Stock Report', description: 'Current inventory levels and low stock alerts', category: 'Material', categoryColor: categoryColorMap['Material'] },
  { id: 'wage-sheet', name: 'Wage Sheet', description: 'Labour wage calculation with overtime and deductions', category: 'Labour', categoryColor: categoryColorMap['Labour'] },
  { id: 'vendor-payment', name: 'Vendor Payment Report', description: 'Payments to vendors with breakdown and overdue tracking', category: 'Vendor', categoryColor: categoryColorMap['Vendor'] },
  { id: 'employee-cost', name: 'Employee Cost Report', description: 'Total employee costs with salary, benefits, and deductions breakdown', category: 'Workforce', categoryColor: categoryColorMap['Workforce'] },
  { id: 'labour-cost-site', name: 'Labour Cost by Site Report', description: 'Labour costs per project/site with man-day analysis', category: 'Labour', categoryColor: categoryColorMap['Labour'] },
  { id: 'booking-revenue', name: 'Booking Revenue Report', description: 'Revenue from plot bookings with monthly trend', category: 'Booking', categoryColor: categoryColorMap['Booking'] },
  { id: 'outstanding-payments', name: 'Outstanding Payments Report', description: 'Pending and overdue payments with buyer-wise breakdown', category: 'Financial', categoryColor: categoryColorMap['Financial'] },
  { id: 'site-profit', name: 'Site-wise Profit Report', description: 'Profit per project with revenue and cost breakdown', category: 'Site', categoryColor: categoryColorMap['Site'] },
];

// ---------------------------------------------------------------------------
// Mock data for individual reports
// ---------------------------------------------------------------------------

const pnlMonthlyData = [
  { month: 'Jan', revenue: 12500000, expenses: 9800000, profit: 2700000 },
  { month: 'Feb', revenue: 14200000, expenses: 10500000, profit: 3700000 },
  { month: 'Mar', revenue: 11800000, expenses: 9200000, profit: 2600000 },
  { month: 'Apr', revenue: 15600000, expenses: 11200000, profit: 4400000 },
  { month: 'May', revenue: 13500000, expenses: 10800000, profit: 2700000 },
  { month: 'Jun', revenue: 16800000, expenses: 12000000, profit: 4800000 },
];

const balanceSheetData = [
  { name: 'Current Assets', value: 14635000 },
  { name: 'Fixed Assets', value: 5200000 },
  { name: 'Current Liabilities', value: 2930000 },
  { name: 'Long-term Liabilities', value: 4500000 },
  { name: 'Equity Capital', value: 10000000 },
  { name: 'Retained Earnings', value: 2405000 },
];

const cashFlowMonthlyData = [
  { month: 'Jan', inflow: 2500000, outflow: 1800000, net: 700000 },
  { month: 'Feb', inflow: 3200000, outflow: 2100000, net: 1100000 },
  { month: 'Mar', inflow: 2800000, outflow: 2400000, net: 400000 },
  { month: 'Apr', inflow: 3500000, outflow: 2900000, net: 600000 },
  { month: 'May', inflow: 4100000, outflow: 3200000, net: 900000 },
  { month: 'Jun', inflow: 3800000, outflow: 3500000, net: 300000 },
];

const projectCostData = [
  { project: 'Sunrise', material: 1800000, labour: 1200000, overhead: 350000, total: 3350000 },
  { project: 'Green Valley', material: 2200000, labour: 1500000, overhead: 420000, total: 4120000 },
  { project: 'Metro Heights', material: 1500000, labour: 980000, overhead: 280000, total: 2760000 },
  { project: 'Lake View', material: 800000, labour: 520000, overhead: 150000, total: 1470000 },
  { project: 'Royal Enclave', material: 1100000, labour: 750000, overhead: 220000, total: 2070000 },
];

const plotSalesStats = [
  { name: 'Sold', value: 257 },
  { name: 'Available', value: 68 },
  { name: 'Reserved', value: 15 },
  { name: 'Under Const.', value: 8 },
];

const attendanceSummaryData = [
  { day: 'Mon', present: 42, absent: 5, overtime: 8 },
  { day: 'Tue', present: 38, absent: 9, overtime: 12 },
  { day: 'Wed', present: 45, absent: 2, overtime: 6 },
  { day: 'Thu', present: 40, absent: 7, overtime: 10 },
  { day: 'Fri', present: 44, absent: 3, overtime: 9 },
  { day: 'Sat', present: 30, absent: 17, overtime: 15 },
];

const materialStockData = [
  { name: 'OPC Cement', category: 'Cement', stock: 450, minStock: 200, value: 171000, status: 'ok' },
  { name: 'TMT Steel Bars', category: 'Steel', stock: 8, minStock: 10, value: 416000, status: 'low' },
  { name: 'Red Clay Bricks', category: 'Bricks', stock: 120000, minStock: 50000, value: 960000, status: 'ok' },
  { name: 'River Sand', category: 'Aggregates', stock: 75, minStock: 50, value: 187500, status: 'ok' },
  { name: '20mm Aggregate', category: 'Aggregates', stock: 42, minStock: 30, value: 75600, status: 'ok' },
  { name: 'PVC Pipes', category: 'Plumbing', stock: 65, minStock: 100, value: 16250, status: 'low' },
  { name: 'Elec. Wire 4mm', category: 'Electrical', stock: 3200, minStock: 5000, value: 38400, status: 'low' },
  { name: 'Vitrified Tiles', category: 'Finishing', stock: 8000, minStock: 5000, value: 440000, status: 'ok' },
  { name: 'Asian Paints', category: 'Finishing', stock: 150, minStock: 200, value: 48000, status: 'low' },
  { name: 'Plywood 19mm', category: 'Carpentry', stock: 30, minStock: 50, value: 54000, status: 'low' },
];

// New report mock data

const vendorPaymentData = [
  { vendor: 'ABC Cement Traders', vendorId: '1', totalPaid: 3200000, pending: 450000, overdue: 0, invoiceCount: 12 },
  { vendor: 'Steel Mart India', vendorId: '2', totalPaid: 5800000, pending: 1200000, overdue: 350000, invoiceCount: 8 },
  { vendor: 'Ramesh Electricals', vendorId: '3', totalPaid: 850000, pending: 470000, overdue: 132000, invoiceCount: 6 },
  { vendor: 'Green Aggregates', vendorId: '4', totalPaid: 1500000, pending: 250000, overdue: 0, invoiceCount: 10 },
  { vendor: 'BuildMart Supplies', vendorId: '5', totalPaid: 4200000, pending: 800000, overdue: 200000, invoiceCount: 18 },
  { vendor: 'Tasty Bites Catering', vendorId: '7', totalPaid: 950000, pending: 125000, overdue: 0, invoiceCount: 45 },
];

const employeeCostData = [
  { department: 'Engineering', salary: 75000, benefits: 22500, deductions: 19600, headcount: 3 },
  { department: 'Accounts', salary: 55000, benefits: 16500, deductions: 14300, headcount: 2 },
  { department: 'Management', salary: 85000, benefits: 25500, deductions: 13000, headcount: 1 },
  { department: 'HR', salary: 30000, benefits: 9000, deductions: 7800, headcount: 1 },
  { department: 'Purchase', salary: 24000, benefits: 7200, deductions: 6400, headcount: 1 },
];

const labourCostSiteData = [
  { project: 'Sunrise Towers', projectId: '1', labourCost: 450000, manDays: 820, avgDailyWage: 549 },
  { project: 'Green Valley Phase 2', projectId: '2', labourCost: 380000, manDays: 640, avgDailyWage: 594 },
  { project: 'Metro Heights', projectId: '3', labourCost: 320000, manDays: 510, avgDailyWage: 627 },
  { project: 'Lake View Residency', projectId: '4', labourCost: 180000, manDays: 360, avgDailyWage: 500 },
  { project: 'Royal Enclave', projectId: '5', labourCost: 270000, manDays: 460, avgDailyWage: 587 },
];

const bookingRevenueData = [
  { month: 'Jan', bookings: 8, revenue: 2200000, avgValue: 275000, collections: 1800000 },
  { month: 'Feb', bookings: 12, revenue: 3800000, avgValue: 316667, collections: 3200000 },
  { month: 'Mar', bookings: 6, revenue: 1500000, avgValue: 250000, collections: 1400000 },
  { month: 'Apr', bookings: 15, revenue: 5200000, avgValue: 346667, collections: 4100000 },
  { month: 'May', bookings: 10, revenue: 3100000, avgValue: 310000, collections: 2800000 },
  { month: 'Jun', bookings: 18, revenue: 6800000, avgValue: 377778, collections: 5500000 },
];

const outstandingPaymentsData = [
  { buyer: 'Suresh Kumar', buyerId: '1', totalOutstanding: 2700000, overdue: 1500000, dueThisMonth: 500000, avgDaysOverdue: 45 },
  { buyer: 'Amit Shah', buyerId: '3', totalOutstanding: 0, overdue: 0, dueThisMonth: 0, avgDaysOverdue: 0 },
  { buyer: 'Neha Gupta', buyerId: '3', totalOutstanding: 5250000, overdue: 800000, dueThisMonth: 1200000, avgDaysOverdue: 30 },
  { buyer: 'Raj Malhotra', buyerId: '1', totalOutstanding: 5200000, overdue: 3200000, dueThisMonth: 2000000, avgDaysOverdue: 60 },
  { buyer: 'Anita Devi', buyerId: '1', totalOutstanding: 2560000, overdue: 0, dueThisMonth: 800000, avgDaysOverdue: 0 },
  { buyer: 'Priya Nair', buyerId: '2', totalOutstanding: 4480000, overdue: 1200000, dueThisMonth: 1500000, avgDaysOverdue: 25 },
];

const siteProfitData = [
  { project: 'Sunrise Towers', projectId: '1', revenue: 18000000, cost: 12500000, profit: 5500000 },
  { project: 'Green Valley Phase 2', projectId: '2', revenue: 14200000, cost: 10800000, profit: 3400000 },
  { project: 'Metro Heights', projectId: '3', revenue: 16500000, cost: 11200000, profit: 5300000 },
  { project: 'Lake View Residency', projectId: '4', revenue: 8200000, cost: 6500000, profit: 1700000 },
  { project: 'Royal Enclave', projectId: '5', revenue: 12000000, cost: 9200000, profit: 2800000 },
];

// ---------------------------------------------------------------------------
// Tooltip style
// ---------------------------------------------------------------------------

const tooltipStyle = {
  backgroundColor: 'hsl(var(--card))',
  border: '1px solid hsl(var(--border))',
  borderRadius: '8px',
  fontSize: '12px',
};

const rupeeFormatter = (value: number) => ['\u20B9' + (value / 100000).toFixed(1) + 'L', ''];
const rupeeTickFormatter = (v: number) => `${(v / 100000).toFixed(0)}L`;
const axisTickStyle = { fill: 'hsl(var(--muted-foreground))', fontSize: 11 };

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export default function ReportsPage() {
  const [initialLoading, setInitialLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedReport, setSelectedReport] = useState<ReportDef | null>(null);
  const [displayMode, setDisplayMode] = useState<DisplayMode>('card');
  const [reportDisplayMode, setReportDisplayMode] = useState<DisplayMode>('card');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('2025-01-01');
  const [dateTo, setDateTo] = useState('2025-05-14');
  const [projectFilter, setProjectFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  // Filtered reports for list view
  const filteredReports = reports.filter((r) => {
    const matchesSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || r.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleViewReport = (report: ReportDef) => {
    setSelectedReport(report);
    setViewMode('report');
    setReportDisplayMode('card');
  };

  const handleBackToList = () => {
    setViewMode('list');
    setSelectedReport(null);
  };

  const handleDownload = (reportName: string, format: DownloadFormat) => {
    toast.success(`Downloading "${reportName}" as ${format.label}`, {
      description: `Report for ${dateFrom} to ${dateTo}`,
    });
  };

  const handlePrint = (reportName: string) => {
    toast.info(`Printing "${reportName}"`, {
      description: 'Send to printer',
    });
  };

  // Category icon helper
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Financial': return IndianRupee;
      case 'Project': return Building2;
      case 'Workforce': return Users;
      case 'Labour': return HardHat;
      case 'Material': return Package;
      case 'Site': return MapPin;
      case 'Vendor': return Package;
      case 'Booking': return TrendingUp;
      default: return FileText;
    }
  };

  // -------------------------------------------------------------------------
  // LIST VIEW
  // -------------------------------------------------------------------------
  const renderListView = () => (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports & Analytics</h1>
          <p className="text-muted-foreground">Comprehensive reporting across all modules</p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4 pb-4">
          <div className="flex flex-col lg:flex-row gap-3 items-end">
            <div className="flex-1 min-w-0">
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search reports..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div className="w-full lg:w-[180px]">
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Category</label>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {categoryOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-full lg:w-[150px]">
              <label className="text-xs font-medium text-muted-foreground mb-1 block">From</label>
              <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            </div>
            <div className="w-full lg:w-[150px]">
              <label className="text-xs font-medium text-muted-foreground mb-1 block">To</label>
              <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </div>
            <div className="w-full lg:w-[180px]">
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Project</label>
              <Select value={projectFilter} onValueChange={setProjectFilter}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Projects</SelectItem>
                  {mockProjects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant={displayMode === 'card' ? 'default' : 'outline'}
                size="icon"
                onClick={() => setDisplayMode('card')}
                title="Card view"
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>
              <Button
                variant={displayMode === 'table' ? 'default' : 'outline'}
                size="icon"
                onClick={() => setDisplayMode('table')}
                title="Table view"
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{filteredReports.length} reports found</p>
      </div>

      {/* Card view */}
      {displayMode === 'card' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredReports.map((report) => {
            const CatIcon = getCategoryIcon(report.category);
            return (
              <Card key={report.id} className="hover:shadow-md transition-shadow group">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <CatIcon className="w-5 h-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <CardTitle className="text-sm font-semibold leading-tight">{report.name}</CardTitle>
                        <CardDescription className="text-xs mt-1 line-clamp-2">{report.description}</CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-center justify-between">
                    <Badge className={report.categoryColor}>{report.category}</Badge>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2 text-xs"
                        onClick={() => handleViewReport(report)}
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" />
                        View
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handlePrint(report.name)}
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Download className="w-3.5 h-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {downloadFormats.map((format) => (
                            <DropdownMenuItem
                              key={format.ext}
                              onClick={() => handleDownload(report.name, format)}
                            >
                              {format.label}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Table view */}
      {displayMode === 'table' && (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Report Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReports.map((report) => {
                  const CatIcon = getCategoryIcon(report.category);
                  return (
                    <TableRow key={report.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <CatIcon className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">{report.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">{report.description}</TableCell>
                      <TableCell>
                        <Badge className={report.categoryColor}>{report.category}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" className="h-8 px-2 text-xs" onClick={() => handleViewReport(report)}>
                            <Eye className="w-3.5 h-3.5 mr-1" />
                            View
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handlePrint(report.name)}>
                            <Printer className="w-3.5 h-3.5" />
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <Download className="w-3.5 h-3.5" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {downloadFormats.map((format) => (
                                <DropdownMenuItem key={format.ext} onClick={() => handleDownload(report.name, format)}>
                                  {format.label}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );

  // -------------------------------------------------------------------------
  // REPORT FILTER BAR (shared by individual reports)
  // -------------------------------------------------------------------------
  const renderReportFilters = (extraFilters?: React.ReactNode) => (
    <Card>
      <CardContent className="pt-4 pb-4">
        <div className="flex flex-col lg:flex-row gap-3 items-end">
          <div className="w-full lg:w-[150px]">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">From</label>
            <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          </div>
          <div className="w-full lg:w-[150px]">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">To</label>
            <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          </div>
          <div className="w-full lg:w-[200px]">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Project</label>
            <Select value={projectFilter} onValueChange={setProjectFilter}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Projects</SelectItem>
                {mockProjects.map((p) => (
                  <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {extraFilters}
          <div className="flex items-center gap-2 ml-auto">
            <Button variant="outline" size="sm" onClick={() => toast.info('Filters applied')}>
              <Filter className="w-3.5 h-3.5 mr-1" />
              Apply
            </Button>
            <div className="flex items-center gap-1">
              <Button
                variant={reportDisplayMode === 'card' ? 'default' : 'outline'}
                size="icon"
                onClick={() => setReportDisplayMode('card')}
                title="Card view"
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>
              <Button
                variant={reportDisplayMode === 'table' ? 'default' : 'outline'}
                size="icon"
                onClick={() => setReportDisplayMode('table')}
                title="Table view"
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  // -------------------------------------------------------------------------
  // KPI Card helper
  // -------------------------------------------------------------------------
  const kpiCard = (title: string, value: string, sub: string, color: string) => (
    <Card>
      <CardContent className="pt-4 pb-4">
        <p className="text-xs font-medium text-muted-foreground mb-1">{title}</p>
        <p className="text-2xl font-bold" style={{ color }}>{value}</p>
        <p className="text-xs text-muted-foreground mt-1">{sub}</p>
      </CardContent>
    </Card>
  );

  // -------------------------------------------------------------------------
  // Download/Print bar for report views
  // -------------------------------------------------------------------------
  const renderReportActions = (reportName: string) => (
    <div className="flex items-center gap-2 flex-wrap">
      <Button variant="outline" size="sm" onClick={() => handlePrint(reportName)}>
        <Printer className="w-3.5 h-3.5 mr-1" />
        Print
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            <Download className="w-3.5 h-3.5 mr-1" />
            Download
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {downloadFormats.map((format) => (
            <DropdownMenuItem key={format.ext} onClick={() => handleDownload(reportName, format)}>
              {format.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <Button variant="outline" size="sm" onClick={() => toast.success('Report exported')}>
        <ArrowUpDown className="w-3.5 h-3.5 mr-1" />
        Export
      </Button>
    </div>
  );

  // -------------------------------------------------------------------------
  // INDIVIDUAL REPORT VIEWS
  // -------------------------------------------------------------------------

  // --- Profit & Loss ---
  const renderProfitAndLoss = () => {
    const totalRevenue = pnlMonthlyData.reduce((s, d) => s + d.revenue, 0);
    const totalExpenses = pnlMonthlyData.reduce((s, d) => s + d.expenses, 0);
    const totalProfit = totalRevenue - totalExpenses;
    const margin = ((totalProfit / totalRevenue) * 100).toFixed(1);

    return (
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Profit & Loss Statement</h1>
            <p className="text-muted-foreground">Revenue vs expenses for the selected period</p>
          </div>
          {renderReportActions('Profit & Loss Statement')}
        </div>

        {/* Filters */}
        {renderReportFilters(
          <div className="w-full lg:w-[180px]">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Status</label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {kpiCard('Total Revenue', '\u20B9' + (totalRevenue / 100000).toFixed(1) + 'L', 'Apr - Jun 2025', 'hsl(142, 64%, 36%)')}
          {kpiCard('Total Expenses', '\u20B9' + (totalExpenses / 100000).toFixed(1) + 'L', 'Apr - Jun 2025', 'hsl(0, 72%, 51%)')}
          {kpiCard('Net Profit', '\u20B9' + (totalProfit / 100000).toFixed(1) + 'L', `Margin: ${margin}%`, 'hsl(210, 72%, 36%)')}
        </div>

        {/* Chart */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Monthly Revenue vs Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={pnlMonthlyData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" tick={axisTickStyle} />
                <YAxis tickFormatter={rupeeTickFormatter} tick={axisTickStyle} />
                <Tooltip formatter={rupeeFormatter} contentStyle={tooltipStyle} />
                <Legend />
                <Bar dataKey="revenue" fill="hsl(142, 64%, 36%)" name="Revenue" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" fill="hsl(0, 72%, 51%)" name="Expenses" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" fill="hsl(210, 72%, 36%)" name="Profit" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Data Section */}
        {reportDisplayMode === 'card' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pnlMonthlyData.map((d) => (
              <Card key={d.month}>
                <CardContent className="pt-4 pb-4">
                  <p className="text-sm font-semibold mb-2">{d.month} 2025</p>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">Revenue</span><span className="font-medium text-emerald-600">{'\u20B9'}{(d.revenue / 100000).toFixed(1)}L</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Expenses</span><span className="font-medium text-red-600">{'\u20B9'}{(d.expenses / 100000).toFixed(1)}L</span></div>
                    <div className="flex justify-between border-t pt-1"><span className="text-muted-foreground font-medium">Profit</span><span className="font-bold text-blue-600">{'\u20B9'}{(d.profit / 100000).toFixed(1)}L</span></div>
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
                  <TableRow>
                    <TableHead>Month</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                    <TableHead className="text-right">Expenses</TableHead>
                    <TableHead className="text-right">Profit</TableHead>
                    <TableHead className="text-right">Margin</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pnlMonthlyData.map((d) => (
                    <TableRow key={d.month}>
                      <TableCell className="font-medium">{d.month} 2025</TableCell>
                      <TableCell className="text-right">{'\u20B9'}{(d.revenue / 100000).toFixed(1)}L</TableCell>
                      <TableCell className="text-right">{'\u20B9'}{(d.expenses / 100000).toFixed(1)}L</TableCell>
                      <TableCell className="text-right font-medium">{'\u20B9'}{(d.profit / 100000).toFixed(1)}L</TableCell>
                      <TableCell className="text-right">{((d.profit / d.revenue) * 100).toFixed(1)}%</TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="bg-muted/50 font-bold">
                    <TableCell>Total</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{(totalRevenue / 100000).toFixed(1)}L</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{(totalExpenses / 100000).toFixed(1)}L</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{(totalProfit / 100000).toFixed(1)}L</TableCell>
                    <TableCell className="text-right">{margin}%</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  // --- Balance Sheet ---
  const renderBalanceSheet = () => {
    const totalAssets = 14635000 + 5200000;
    const totalLiabilities = 2930000 + 4500000;
    const totalEquity = 10000000 + 2405000;

    const pieData = [
      { name: 'Current Assets', value: 14635000 },
      { name: 'Fixed Assets', value: 5200000 },
      { name: 'Liabilities', value: totalLiabilities },
      { name: 'Equity', value: totalEquity },
    ];

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Balance Sheet</h1>
            <p className="text-muted-foreground">Assets, liabilities, and equity snapshot</p>
          </div>
          {renderReportActions('Balance Sheet')}
        </div>

        {renderReportFilters()}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {kpiCard('Total Assets', '\u20B9' + (totalAssets / 100000).toFixed(1) + 'L', 'Current + Fixed', 'hsl(210, 72%, 36%)')}
          {kpiCard('Total Liabilities', '\u20B9' + (totalLiabilities / 100000).toFixed(1) + 'L', 'Current + Long-term', 'hsl(0, 72%, 51%)')}
          {kpiCard('Total Equity', '\u20B9' + (totalEquity / 100000).toFixed(1) + 'L', 'Capital + Retained', 'hsl(142, 64%, 36%)')}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <PieChartIcon className="w-4 h-4" />
                Composition
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RechartsPie>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value">
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => ['\u20B9' + (value / 100000).toFixed(1) + 'L', '']} contentStyle={tooltipStyle} />
                  <Legend />
                </RechartsPie>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Summary</CardTitle>
            </CardHeader>
            <CardContent>
              {reportDisplayMode === 'card' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {balanceSheetData.map((item, i) => (
                    <Card key={item.name} className="bg-muted/30">
                      <CardContent className="pt-3 pb-3">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                          <p className="text-xs font-medium text-muted-foreground">{item.name}</p>
                        </div>
                        <p className="text-lg font-bold">{'\u20B9'}{(item.value / 100000).toFixed(1)}L</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {balanceSheetData.map((item) => (
                      <TableRow key={item.name}>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell className="text-right">{'\u20B9'}{(item.value / 100000).toFixed(1)}L</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  // --- Cash Flow ---
  const renderCashFlow = () => {
    const totalInflow = cashFlowMonthlyData.reduce((s, d) => s + d.inflow, 0);
    const totalOutflow = cashFlowMonthlyData.reduce((s, d) => s + d.outflow, 0);
    const netCash = totalInflow - totalOutflow;
    const operatingCash = Math.round(totalInflow * 0.65);
    const investingCash = Math.round(totalOutflow * 0.25);
    const financingCash = Math.round(totalOutflow * 0.30);

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Cash Flow Statement</h1>
            <p className="text-muted-foreground">Cash inflows and outflows analysis</p>
          </div>
          {renderReportActions('Cash Flow Statement')}
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/reports" className="hover:text-primary" onClick={(e) => { e.preventDefault(); handleBackToList(); }}>Reports</Link>
          <span>/</span>
          <span className="text-foreground font-medium">Cash Flow</span>
        </div>

        {renderReportFilters()}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpiCard('Net Cash Flow', '\u20B9' + (netCash / 100000).toFixed(1) + 'L', '6 months', 'hsl(210, 72%, 36%)')}
          {kpiCard('Operating Cash', '\u20B9' + (operatingCash / 100000).toFixed(1) + 'L', '6 months', 'hsl(142, 64%, 36%)')}
          {kpiCard('Investing Cash', '\u20B9' + (investingCash / 100000).toFixed(1) + 'L', '6 months', 'hsl(38, 92%, 50%)')}
          {kpiCard('Financing Cash', '\u20B9' + (financingCash / 100000).toFixed(1) + 'L', '6 months', 'hsl(280, 64%, 36%)')}
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Cash Flow Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={cashFlowMonthlyData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" tick={axisTickStyle} />
                <YAxis tickFormatter={rupeeTickFormatter} tick={axisTickStyle} />
                <Tooltip formatter={rupeeFormatter} contentStyle={tooltipStyle} />
                <Legend />
                <Area type="monotone" dataKey="inflow" stroke="hsl(142, 64%, 36%)" fill="hsl(142, 64%, 36%)" fillOpacity={0.2} strokeWidth={2} name="Inflow" />
                <Area type="monotone" dataKey="outflow" stroke="hsl(0, 72%, 51%)" fill="hsl(0, 72%, 51%)" fillOpacity={0.2} strokeWidth={2} name="Outflow" />
                <Area type="monotone" dataKey="net" stroke="hsl(210, 72%, 36%)" fill="hsl(210, 72%, 36%)" fillOpacity={0.2} strokeWidth={2} name="Net" strokeDasharray="5 5" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {reportDisplayMode === 'card' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cashFlowMonthlyData.map((d) => (
              <Card key={d.month}>
                <CardContent className="pt-4 pb-4">
                  <p className="text-sm font-semibold mb-2">{d.month} 2025</p>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">Inflow</span><span className="font-medium text-emerald-600">{'\u20B9'}{(d.inflow / 100000).toFixed(1)}L</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Outflow</span><span className="font-medium text-red-600">{'\u20B9'}{(d.outflow / 100000).toFixed(1)}L</span></div>
                    <div className="flex justify-between border-t pt-1"><span className="text-muted-foreground font-medium">Net</span><span className="font-bold text-blue-600">{'\u20B9'}{(d.net / 100000).toFixed(1)}L</span></div>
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
                  <TableRow>
                    <TableHead>Month</TableHead>
                    <TableHead className="text-right">Inflow</TableHead>
                    <TableHead className="text-right">Outflow</TableHead>
                    <TableHead className="text-right">Net</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cashFlowMonthlyData.map((d) => (
                    <TableRow key={d.month}>
                      <TableCell className="font-medium">{d.month} 2025</TableCell>
                      <TableCell className="text-right text-emerald-600">{'\u20B9'}{(d.inflow / 100000).toFixed(1)}L</TableCell>
                      <TableCell className="text-right text-red-600">{'\u20B9'}{(d.outflow / 100000).toFixed(1)}L</TableCell>
                      <TableCell className="text-right font-medium">{'\u20B9'}{(d.net / 100000).toFixed(1)}L</TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="bg-muted/50 font-bold">
                    <TableCell>Total</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{(totalInflow / 100000).toFixed(1)}L</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{(totalOutflow / 100000).toFixed(1)}L</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{(netCash / 100000).toFixed(1)}L</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  // --- Project Cost ---
  const renderProjectCost = () => {
    const totalMat = projectCostData.reduce((s, d) => s + d.material, 0);
    const totalLab = projectCostData.reduce((s, d) => s + d.labour, 0);
    const totalOvhd = projectCostData.reduce((s, d) => s + d.overhead, 0);
    const grandTotal = totalMat + totalLab + totalOvhd;

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Project Cost Report</h1>
            <p className="text-muted-foreground">Material, labour, and overhead costs per project</p>
          </div>
          {renderReportActions('Project Cost Report')}
        </div>

        {renderReportFilters()}

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {kpiCard('Material Cost', '\u20B9' + (totalMat / 100000).toFixed(1) + 'L', `${projectCostData.length} projects`, 'hsl(210, 72%, 36%)')}
          {kpiCard('Labour Cost', '\u20B9' + (totalLab / 100000).toFixed(1) + 'L', `${projectCostData.length} projects`, 'hsl(160, 60%, 38%)')}
          {kpiCard('Overhead', '\u20B9' + (totalOvhd / 100000).toFixed(1) + 'L', `${projectCostData.length} projects`, 'hsl(38, 92%, 50%)')}
          {kpiCard('Grand Total', '\u20B9' + (grandTotal / 100000).toFixed(1) + 'L', 'All projects', 'hsl(280, 64%, 36%)')}
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Project-wise Cost Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={projectCostData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="project" tick={axisTickStyle} />
                <YAxis tickFormatter={rupeeTickFormatter} tick={axisTickStyle} />
                <Tooltip formatter={rupeeFormatter} contentStyle={tooltipStyle} />
                <Legend />
                <Bar dataKey="material" fill="hsl(210, 72%, 36%)" name="Material" radius={[4, 4, 0, 0]} />
                <Bar dataKey="labour" fill="hsl(160, 60%, 38%)" name="Labour" radius={[4, 4, 0, 0]} />
                <Bar dataKey="overhead" fill="hsl(38, 92%, 50%)" name="Overhead" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {reportDisplayMode === 'card' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {projectCostData.map((d) => {
              const proj = mockProjects.find((p) => p.name.startsWith(d.project));
              return (
                <Card key={d.project}>
                  <CardContent className="pt-4 pb-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Building2 className="w-4 h-4 text-primary" />
                      <p className="text-sm font-semibold">{d.project}</p>
                      {proj && <Badge variant="outline" className="text-xs ml-auto">{proj.status}</Badge>}
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between"><span className="text-muted-foreground">Material</span><span>{'\u20B9'}{(d.material / 100000).toFixed(1)}L</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Labour</span><span>{'\u20B9'}{(d.labour / 100000).toFixed(1)}L</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Overhead</span><span>{'\u20B9'}{(d.overhead / 100000).toFixed(1)}L</span></div>
                      <div className="flex justify-between border-t pt-1 font-bold"><span>Total</span><span>{'\u20B9'}{(d.total / 100000).toFixed(1)}L</span></div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Project</TableHead>
                    <TableHead className="text-right">Material</TableHead>
                    <TableHead className="text-right">Labour</TableHead>
                    <TableHead className="text-right">Overhead</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {projectCostData.map((d) => (
                    <TableRow key={d.project}>
                      <TableCell className="font-medium">{d.project}</TableCell>
                      <TableCell className="text-right">{'\u20B9'}{(d.material / 100000).toFixed(1)}L</TableCell>
                      <TableCell className="text-right">{'\u20B9'}{(d.labour / 100000).toFixed(1)}L</TableCell>
                      <TableCell className="text-right">{'\u20B9'}{(d.overhead / 100000).toFixed(1)}L</TableCell>
                      <TableCell className="text-right font-bold">{'\u20B9'}{(d.total / 100000).toFixed(1)}L</TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="bg-muted/50 font-bold">
                    <TableCell>Total</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{(totalMat / 100000).toFixed(1)}L</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{(totalLab / 100000).toFixed(1)}L</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{(totalOvhd / 100000).toFixed(1)}L</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{(grandTotal / 100000).toFixed(1)}L</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  // --- Plot Sales ---
  const renderPlotSales = () => {
    const totalPlots = plotSalesStats.reduce((s, d) => s + d.value, 0);
    const soldPct = ((plotSalesStats[0].value / totalPlots) * 100).toFixed(1);
    const totalRevenue = mockPlots.reduce((s, p) => s + p.price, 0);
    const soldRevenue = mockPlots.filter((p) => p.status === 'sold').reduce((s, p) => s + p.price, 0);

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Plot Sales Report</h1>
            <p className="text-muted-foreground">Sold, available, and reserved plots summary</p>
          </div>
          {renderReportActions('Plot Sales Report')}
        </div>

        {renderReportFilters(
          <div className="w-full lg:w-[180px]">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Status</label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="sold">Sold</SelectItem>
                <SelectItem value="available">Available</SelectItem>
                <SelectItem value="reserved">Reserved</SelectItem>
                <SelectItem value="under-construction">Under Construction</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {kpiCard('Total Plots', String(totalPlots), 'Across all projects', 'hsl(210, 72%, 36%)')}
          {kpiCard('Sold', String(plotSalesStats[0].value), `${soldPct}% sold`, 'hsl(142, 64%, 36%)')}
          {kpiCard('Available', String(plotSalesStats[1].value), 'Ready to sell', 'hsl(38, 92%, 50%)')}
          {kpiCard('Revenue', '\u20B9' + (soldRevenue / 100000).toFixed(1) + 'L', 'From sold plots', 'hsl(280, 64%, 36%)')}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <PieChartIcon className="w-4 h-4" />
                Plot Sales Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <RechartsPie>
                  <Pie data={plotSalesStats} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value">
                    {plotSalesStats.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend />
                </RechartsPie>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Legend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {plotSalesStats.map((item, i) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                      <span className="text-sm text-muted-foreground">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{item.value}</span>
                      <span className="text-xs text-muted-foreground">({((item.value / totalPlots) * 100).toFixed(1)}%)</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {reportDisplayMode === 'card' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {mockPlots.map((plot) => (
              <Card key={plot.id}>
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-semibold">{plot.number}</p>
                    <Badge variant={plot.status === 'sold' ? 'default' : plot.status === 'available' ? 'outline' : 'secondary'}>
                      {plot.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{plot.project}</p>
                  <div className="grid grid-cols-2 gap-1 text-xs">
                    <div className="text-muted-foreground">Area</div><div className="text-right">{plot.area} sqft</div>
                    <div className="text-muted-foreground">Rate</div><div className="text-right">{'\u20B9'}{plot.rate}/sqft</div>
                    <div className="text-muted-foreground">Price</div><div className="text-right font-medium">{'\u20B9'}{(plot.price / 100000).toFixed(1)}L</div>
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
                  <TableRow>
                    <TableHead>Plot #</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead>Area</TableHead>
                    <TableHead>Rate</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Booked By</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockPlots.map((plot) => (
                    <TableRow key={plot.id}>
                      <TableCell className="font-medium">{plot.number}</TableCell>
                      <TableCell>{plot.project}</TableCell>
                      <TableCell>{plot.area} sqft</TableCell>
                      <TableCell>{'\u20B9'}{plot.rate}/sqft</TableCell>
                      <TableCell>{'\u20B9'}{(plot.price / 100000).toFixed(1)}L</TableCell>
                      <TableCell>
                        <Badge variant={plot.status === 'sold' ? 'default' : plot.status === 'available' ? 'outline' : 'secondary'}>
                          {plot.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{plot.bookedBy || '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  // --- Salary Disbursement ---
  const renderSalaryDisbursement = () => {
    const activeEmployees = mockEmployees.filter((e) => e.status === 'active');
    const totalBasic = activeEmployees.reduce((s, e) => s + e.salary.basic, 0);
    const totalGross = activeEmployees.reduce((s, e) => s + e.salary.basic + e.salary.hra + e.salary.da + e.salary.allowances, 0);
    const totalDeductions = activeEmployees.reduce((s, e) => s + e.salary.deductions, 0);
    const totalNet = totalGross - totalDeductions;

    const salaryChartData = activeEmployees.map((e) => ({
      name: e.firstName,
      gross: e.salary.basic + e.salary.hra + e.salary.da + e.salary.allowances,
      deductions: e.salary.deductions,
      net: e.salary.basic + e.salary.hra + e.salary.da + e.salary.allowances - e.salary.deductions,
    }));

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Salary Disbursement Report</h1>
            <p className="text-muted-foreground">Monthly salary breakdown and payouts</p>
          </div>
          {renderReportActions('Salary Disbursement Report')}
        </div>

        {renderReportFilters(
          <div className="w-full lg:w-[180px]">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Department</label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                <SelectItem value="Engineering">Engineering</SelectItem>
                <SelectItem value="Accounts">Accounts</SelectItem>
                <SelectItem value="Management">Management</SelectItem>
                <SelectItem value="HR">HR</SelectItem>
                <SelectItem value="Purchase">Purchase</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {kpiCard('Total Basic', '\u20B9' + (totalBasic / 100000).toFixed(1) + 'L', `${activeEmployees.length} employees`, 'hsl(210, 72%, 36%)')}
          {kpiCard('Total Gross', '\u20B9' + (totalGross / 100000).toFixed(1) + 'L', 'Before deductions', 'hsl(142, 64%, 36%)')}
          {kpiCard('Total Deductions', '\u20B9' + (totalDeductions / 100000).toFixed(1) + 'L', 'Tax + PF + etc.', 'hsl(0, 72%, 51%)')}
          {kpiCard('Net Pay', '\u20B9' + (totalNet / 100000).toFixed(1) + 'L', 'Take home', 'hsl(280, 64%, 36%)')}
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Employee Salary Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={salaryChartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="name" tick={axisTickStyle} />
                <YAxis tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} tick={axisTickStyle} />
                <Tooltip formatter={(value: number) => ['\u20B9' + value.toLocaleString(), '']} contentStyle={tooltipStyle} />
                <Legend />
                <Bar dataKey="gross" fill="hsl(142, 64%, 36%)" name="Gross" radius={[4, 4, 0, 0]} />
                <Bar dataKey="deductions" fill="hsl(0, 72%, 51%)" name="Deductions" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {reportDisplayMode === 'card' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {mockEmployees.map((emp) => {
              const gross = emp.salary.basic + emp.salary.hra + emp.salary.da + emp.salary.allowances;
              const net = gross - emp.salary.deductions;
              return (
                <Card key={emp.id}>
                  <CardContent className="pt-4 pb-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-semibold">{emp.firstName} {emp.lastName}</p>
                      <Badge variant={emp.status === 'active' ? 'default' : 'outline'}>{emp.status}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">{emp.designation} - {emp.department}</p>
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between"><span className="text-muted-foreground">Basic</span><span>{'\u20B9'}{emp.salary.basic.toLocaleString()}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">HRA</span><span>{'\u20B9'}{emp.salary.hra.toLocaleString()}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">DA</span><span>{'\u20B9'}{emp.salary.da.toLocaleString()}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Allowances</span><span>{'\u20B9'}{emp.salary.allowances.toLocaleString()}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Deductions</span><span className="text-red-600">-{'\u20B9'}{emp.salary.deductions.toLocaleString()}</span></div>
                      <div className="flex justify-between border-t pt-1 font-bold"><span>Net Pay</span><span>{'\u20B9'}{net.toLocaleString()}</span></div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead className="text-right">Basic</TableHead>
                    <TableHead className="text-right">HRA</TableHead>
                    <TableHead className="text-right">DA</TableHead>
                    <TableHead className="text-right">Allowances</TableHead>
                    <TableHead className="text-right">Deductions</TableHead>
                    <TableHead className="text-right">Net Pay</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockEmployees.map((emp) => {
                    const gross = emp.salary.basic + emp.salary.hra + emp.salary.da + emp.salary.allowances;
                    const net = gross - emp.salary.deductions;
                    return (
                      <TableRow key={emp.id}>
                        <TableCell className="font-medium">{emp.firstName} {emp.lastName}</TableCell>
                        <TableCell>{emp.department}</TableCell>
                        <TableCell className="text-right">{'\u20B9'}{emp.salary.basic.toLocaleString()}</TableCell>
                        <TableCell className="text-right">{'\u20B9'}{emp.salary.hra.toLocaleString()}</TableCell>
                        <TableCell className="text-right">{'\u20B9'}{emp.salary.da.toLocaleString()}</TableCell>
                        <TableCell className="text-right">{'\u20B9'}{emp.salary.allowances.toLocaleString()}</TableCell>
                        <TableCell className="text-right text-red-600">-{'\u20B9'}{emp.salary.deductions.toLocaleString()}</TableCell>
                        <TableCell className="text-right font-bold">{'\u20B9'}{net.toLocaleString()}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  // --- Labour Attendance ---
  const renderLabourAttendance = () => {
    const totalPresent = attendanceSummaryData.reduce((s, d) => s + d.present, 0);
    const totalAbsent = attendanceSummaryData.reduce((s, d) => s + d.absent, 0);
    const totalOvertime = attendanceSummaryData.reduce((s, d) => s + d.overtime, 0);
    const avgAttendance = ((totalPresent / (totalPresent + totalAbsent)) * 100).toFixed(1);

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Labour Attendance Report</h1>
            <p className="text-muted-foreground">Daily attendance summary and statistics</p>
          </div>
          {renderReportActions('Labour Attendance Report')}
        </div>

        {renderReportFilters(
          <div className="w-full lg:w-[180px]">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Trade</label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Trades</SelectItem>
                <SelectItem value="mason">Mason</SelectItem>
                <SelectItem value="carpenter">Carpenter</SelectItem>
                <SelectItem value="electrician">Electrician</SelectItem>
                <SelectItem value="plumber">Plumber</SelectItem>
                <SelectItem value="helper">Helper</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {kpiCard('Total Present', String(totalPresent), '6-day total', 'hsl(142, 64%, 36%)')}
          {kpiCard('Total Absent', String(totalAbsent), '6-day total', 'hsl(0, 72%, 51%)')}
          {kpiCard('Overtime Hours', String(totalOvertime), '6-day total', 'hsl(38, 92%, 50%)')}
          {kpiCard('Avg. Attendance', avgAttendance + '%', 'Attendance rate', 'hsl(210, 72%, 36%)')}
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Weekly Attendance Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={attendanceSummaryData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="day" tick={axisTickStyle} />
                <YAxis tick={axisTickStyle} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend />
                <Bar dataKey="present" fill="hsl(142, 64%, 36%)" name="Present" radius={[4, 4, 0, 0]} />
                <Bar dataKey="absent" fill="hsl(0, 72%, 51%)" name="Absent" radius={[4, 4, 0, 0]} />
                <Bar dataKey="overtime" fill="hsl(38, 92%, 50%)" name="Overtime" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {reportDisplayMode === 'card' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {mockLabour.filter((l) => l.status === 'active').map((labour) => (
              <Card key={labour.id}>
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-semibold">{labour.firstName} {labour.lastName}</p>
                    <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">{labour.trade}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{labour.project}</p>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between"><span className="text-muted-foreground">Daily Wage</span><span>{'\u20B9'}{labour.dailyWage}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">OT Rate</span><span>{'\u20B9'}{labour.overtimeRate}/hr</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Days Present</span><span className="font-medium text-emerald-600">{Math.floor(Math.random() * 5) + 20}/26</span></div>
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
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Trade</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead className="text-right">Daily Wage</TableHead>
                    <TableHead className="text-right">OT Rate</TableHead>
                    <TableHead>Days Present</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockLabour.map((l) => (
                    <TableRow key={l.id}>
                      <TableCell className="font-medium">{l.firstName} {l.lastName}</TableCell>
                      <TableCell>{l.trade}</TableCell>
                      <TableCell>{l.project || '-'}</TableCell>
                      <TableCell className="text-right">{'\u20B9'}{l.dailyWage}</TableCell>
                      <TableCell className="text-right">{'\u20B9'}{l.overtimeRate}/hr</TableCell>
                      <TableCell>{Math.floor(Math.random() * 5) + 20}/26</TableCell>
                      <TableCell>
                        <Badge variant={l.status === 'active' ? 'default' : 'outline'}>{l.status}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  // --- Material Stock ---
  const renderMaterialStock = () => {
    const lowStockItems = materialStockData.filter((m) => m.status === 'low');
    const totalValue = materialStockData.reduce((s, m) => s + m.value, 0);
    const okItems = materialStockData.filter((m) => m.status === 'ok');

    const categoryData = ['Cement', 'Steel', 'Bricks', 'Aggregates', 'Plumbing', 'Electrical', 'Finishing', 'Carpentry']
      .map((cat) => ({
        category: cat,
        items: materialStockData.filter((m) => m.category === cat).length,
        value: materialStockData.filter((m) => m.category === cat).reduce((s, m) => s + m.value, 0),
      }))
      .filter((c) => c.items > 0);

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Material Stock Report</h1>
            <p className="text-muted-foreground">Current inventory levels and low stock alerts</p>
          </div>
          {renderReportActions('Material Stock Report')}
        </div>

        {renderReportFilters(
          <div className="w-full lg:w-[180px]">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Stock Status</label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="ok">In Stock</SelectItem>
                <SelectItem value="low">Low Stock</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {kpiCard('Total Items', String(materialStockData.length), 'Tracked materials', 'hsl(210, 72%, 36%)')}
          {kpiCard('Total Value', '\u20B9' + (totalValue / 100000).toFixed(1) + 'L', 'Inventory value', 'hsl(142, 64%, 36%)')}
          {kpiCard('In Stock', String(okItems.length), 'Above minimum', 'hsl(142, 64%, 36%)')}
          {kpiCard('Low Stock', String(lowStockItems.length), 'Below minimum', 'hsl(0, 72%, 51%)')}
        </div>

        {/* Low stock alert */}
        {lowStockItems.length > 0 && (
          <Card className="border-amber-300 bg-amber-50/50 dark:border-amber-700 dark:bg-amber-950/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2 text-amber-700 dark:text-amber-400">
                <AlertTriangle className="w-4 h-4" />
                Low Stock Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {lowStockItems.map((item) => (
                  <Badge key={item.name} variant="destructive" className="text-xs">
                    {item.name} ({item.stock}/{item.minStock})
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Inventory by Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="category" tick={axisTickStyle} />
                <YAxis tickFormatter={rupeeTickFormatter} tick={axisTickStyle} />
                <Tooltip formatter={rupeeFormatter} contentStyle={tooltipStyle} />
                <Bar dataKey="value" fill="hsl(210, 72%, 36%)" name="Value" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {reportDisplayMode === 'card' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {materialStockData.map((mat) => (
              <Card key={mat.name} className={mat.status === 'low' ? 'border-amber-300 dark:border-amber-700' : ''}>
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-semibold">{mat.name}</p>
                    <Badge variant={mat.status === 'low' ? 'destructive' : 'default'}>
                      {mat.status === 'low' ? 'Low Stock' : 'In Stock'}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{mat.category}</p>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between"><span className="text-muted-foreground">Current Stock</span><span className={mat.status === 'low' ? 'text-red-600 font-medium' : ''}>{mat.stock} {mat.category === 'Bricks' ? 'nos' : mat.category === 'Aggregates' ? 'cum' : 'units'}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Min. Stock</span><span>{mat.minStock}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Value</span><span className="font-medium">{'\u20B9'}{mat.value.toLocaleString()}</span></div>
                  </div>
                  {/* Stock level bar */}
                  <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${mat.status === 'low' ? 'bg-red-500' : 'bg-emerald-500'}`}
                      style={{ width: `${Math.min(100, (mat.stock / mat.minStock) * 100)}%` }}
                    />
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
                  <TableRow>
                    <TableHead>Material</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Current Stock</TableHead>
                    <TableHead className="text-right">Min. Stock</TableHead>
                    <TableHead className="text-right">Value</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {materialStockData.map((mat) => (
                    <TableRow key={mat.name}>
                      <TableCell className="font-medium">{mat.name}</TableCell>
                      <TableCell>{mat.category}</TableCell>
                      <TableCell className="text-right">{mat.stock}</TableCell>
                      <TableCell className="text-right">{mat.minStock}</TableCell>
                      <TableCell className="text-right">{'\u20B9'}{mat.value.toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge variant={mat.status === 'low' ? 'destructive' : 'default'}>
                          {mat.status === 'low' ? 'Low Stock' : 'In Stock'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  // --- Wage Sheet ---
  const renderWageSheet = () => {
    const activeLabour = mockLabour.filter((l) => l.status === 'active');
    const wageData = activeLabour.map((l) => {
      const daysWorked = Math.floor(Math.random() * 5) + 22;
      const otHours = Math.floor(Math.random() * 10) + 5;
      const basicWage = l.dailyWage * daysWorked;
      const otPay = l.overtimeRate * otHours;
      const deduction = Math.floor(Math.random() * 500) + 200;
      const netWage = basicWage + otPay - deduction;
      return { ...l, daysWorked, otHours, basicWage, otPay, deduction, netWage };
    });

    const totalBasic = wageData.reduce((s, w) => s + w.basicWage, 0);
    const totalOT = wageData.reduce((s, w) => s + w.otPay, 0);
    const totalDeductions = wageData.reduce((s, w) => s + w.deduction, 0);
    const totalNet = wageData.reduce((s, w) => s + w.netWage, 0);

    const wageChartData = wageData.map((w) => ({
      name: w.firstName,
      basic: w.basicWage,
      ot: w.otPay,
      deduction: w.deduction,
    }));

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Wage Sheet</h1>
            <p className="text-muted-foreground">Labour wage calculation with overtime and deductions</p>
          </div>
          {renderReportActions('Wage Sheet')}
        </div>

        {renderReportFilters(
          <div className="w-full lg:w-[180px]">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Trade</label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Trades</SelectItem>
                <SelectItem value="mason">Mason</SelectItem>
                <SelectItem value="carpenter">Carpenter</SelectItem>
                <SelectItem value="electrician">Electrician</SelectItem>
                <SelectItem value="plumber">Plumber</SelectItem>
                <SelectItem value="helper">Helper</SelectItem>
                <SelectItem value="operator">Operator</SelectItem>
                <SelectItem value="welder">Welder</SelectItem>
                <SelectItem value="barbender">Barbender</SelectItem>
                <SelectItem value="painter">Painter</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {kpiCard('Total Basic Wages', '\u20B9' + totalBasic.toLocaleString(), `${activeLabour.length} labourers`, 'hsl(210, 72%, 36%)')}
          {kpiCard('Total OT Pay', '\u20B9' + totalOT.toLocaleString(), 'Overtime earnings', 'hsl(38, 92%, 50%)')}
          {kpiCard('Total Deductions', '\u20B9' + totalDeductions.toLocaleString(), 'Advances + Others', 'hsl(0, 72%, 51%)')}
          {kpiCard('Net Payout', '\u20B9' + totalNet.toLocaleString(), 'Total payable', 'hsl(142, 64%, 36%)')}
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Wage Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={wageChartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="name" tick={axisTickStyle} />
                <YAxis tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} tick={axisTickStyle} />
                <Tooltip formatter={(value: number) => ['\u20B9' + value.toLocaleString(), '']} contentStyle={tooltipStyle} />
                <Legend />
                <Bar dataKey="basic" fill="hsl(210, 72%, 36%)" name="Basic" radius={[4, 4, 0, 0]} />
                <Bar dataKey="ot" fill="hsl(38, 92%, 50%)" name="Overtime" radius={[4, 4, 0, 0]} />
                <Bar dataKey="deduction" fill="hsl(0, 72%, 51%)" name="Deductions" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {reportDisplayMode === 'card' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {wageData.map((w) => (
              <Card key={w.id}>
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-semibold">{w.firstName} {w.lastName}</p>
                    <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">{w.trade}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{w.project}</p>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between"><span className="text-muted-foreground">Days Worked</span><span>{w.daysWorked}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Daily Wage</span><span>{'\u20B9'}{w.dailyWage}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Basic Wages</span><span>{'\u20B9'}{w.basicWage.toLocaleString()}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">OT Hours</span><span>{w.otHours} hrs</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">OT Pay</span><span>{'\u20B9'}{w.otPay.toLocaleString()}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Deductions</span><span className="text-red-600">-{'\u20B9'}{w.deduction.toLocaleString()}</span></div>
                    <div className="flex justify-between border-t pt-1 font-bold"><span>Net Wage</span><span>{'\u20B9'}{w.netWage.toLocaleString()}</span></div>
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
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Trade</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead className="text-right">Days</TableHead>
                    <TableHead className="text-right">Basic</TableHead>
                    <TableHead className="text-right">OT Hrs</TableHead>
                    <TableHead className="text-right">OT Pay</TableHead>
                    <TableHead className="text-right">Deductions</TableHead>
                    <TableHead className="text-right">Net Wage</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {wageData.map((w) => (
                    <TableRow key={w.id}>
                      <TableCell className="font-medium">{w.firstName} {w.lastName}</TableCell>
                      <TableCell>{w.trade}</TableCell>
                      <TableCell>{w.project}</TableCell>
                      <TableCell className="text-right">{w.daysWorked}</TableCell>
                      <TableCell className="text-right">{'\u20B9'}{w.basicWage.toLocaleString()}</TableCell>
                      <TableCell className="text-right">{w.otHours}</TableCell>
                      <TableCell className="text-right">{'\u20B9'}{w.otPay.toLocaleString()}</TableCell>
                      <TableCell className="text-right text-red-600">-{'\u20B9'}{w.deduction.toLocaleString()}</TableCell>
                      <TableCell className="text-right font-bold">{'\u20B9'}{w.netWage.toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="bg-muted/50 font-bold">
                    <TableCell colSpan={4}>Total</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{totalBasic.toLocaleString()}</TableCell>
                    <TableCell />
                    <TableCell className="text-right">{'\u20B9'}{totalOT.toLocaleString()}</TableCell>
                    <TableCell className="text-right text-red-600">-{'\u20B9'}{totalDeductions.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{totalNet.toLocaleString()}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  // --- Vendor Payment Report ---
  const renderVendorPayment = () => {
    const totalPaid = vendorPaymentData.reduce((s, d) => s + d.totalPaid, 0);
    const totalPending = vendorPaymentData.reduce((s, d) => s + d.pending, 0);
    const totalOverdue = vendorPaymentData.reduce((s, d) => s + d.overdue, 0);
    const vendorCount = vendorPaymentData.length;

    const chartData = vendorPaymentData.map((v) => ({
      vendor: v.vendor.length > 12 ? v.vendor.substring(0, 12) + '...' : v.vendor,
      paid: v.totalPaid,
      pending: v.pending,
      overdue: v.overdue,
    }));

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Vendor Payment Report</h1>
            <p className="text-muted-foreground">Payments to vendors with breakdown and overdue tracking</p>
          </div>
          {renderReportActions('Vendor Payment Report')}
        </div>

        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/reports" className="hover:text-primary" onClick={(e) => { e.preventDefault(); handleBackToList(); }}>Reports</Link>
          <span>/</span>
          <span className="text-foreground font-medium">Vendor Payment</span>
        </div>

        {renderReportFilters()}

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {kpiCard('Total Paid', '\u20B9' + (totalPaid / 100000).toFixed(1) + 'L', `${vendorCount} vendors`, 'hsl(142, 64%, 36%)')}
          {kpiCard('Pending', '\u20B9' + (totalPending / 100000).toFixed(1) + 'L', 'Awaiting payment', 'hsl(38, 92%, 50%)')}
          {kpiCard('Overdue', '\u20B9' + (totalOverdue / 100000).toFixed(1) + 'L', 'Past due date', 'hsl(0, 72%, 51%)')}
          {kpiCard('Vendor Count', String(vendorCount), 'Active vendors', 'hsl(210, 72%, 36%)')}
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Vendor-wise Payment Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="vendor" tick={axisTickStyle} />
                <YAxis tickFormatter={rupeeTickFormatter} tick={axisTickStyle} />
                <Tooltip formatter={rupeeFormatter} contentStyle={tooltipStyle} />
                <Legend />
                <Bar dataKey="paid" fill="hsl(142, 64%, 36%)" name="Paid" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" fill="hsl(38, 92%, 50%)" name="Pending" radius={[4, 4, 0, 0]} />
                <Bar dataKey="overdue" fill="hsl(0, 72%, 51%)" name="Overdue" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {reportDisplayMode === 'card' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {vendorPaymentData.map((v) => (
              <Card key={v.vendorId}>
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Link href={`/vendors/${v.vendorId}`} className="text-sm font-semibold text-primary hover:underline">{v.vendor}</Link>
                    <Badge variant="outline" className="text-xs ml-auto">{v.invoiceCount} inv.</Badge>
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">Paid</span><span className="font-medium text-emerald-600">{'\u20B9'}{(v.totalPaid / 100000).toFixed(1)}L</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Pending</span><span className="font-medium text-amber-600">{'\u20B9'}{(v.pending / 100000).toFixed(1)}L</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Overdue</span><span className="font-medium text-red-600">{'\u20B9'}{(v.overdue / 100000).toFixed(1)}L</span></div>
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
                  <TableRow>
                    <TableHead>Vendor</TableHead>
                    <TableHead className="text-right">Total Paid</TableHead>
                    <TableHead className="text-right">Pending</TableHead>
                    <TableHead className="text-right">Overdue</TableHead>
                    <TableHead className="text-right">Invoices</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vendorPaymentData.map((v) => (
                    <TableRow key={v.vendorId}>
                      <TableCell>
                        <Link href={`/vendors/${v.vendorId}`} className="font-medium text-primary hover:underline">{v.vendor}</Link>
                      </TableCell>
                      <TableCell className="text-right text-emerald-600">{'\u20B9'}{(v.totalPaid / 100000).toFixed(1)}L</TableCell>
                      <TableCell className="text-right text-amber-600">{'\u20B9'}{(v.pending / 100000).toFixed(1)}L</TableCell>
                      <TableCell className="text-right text-red-600">{'\u20B9'}{(v.overdue / 100000).toFixed(1)}L</TableCell>
                      <TableCell className="text-right">{v.invoiceCount}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="bg-muted/50 font-bold">
                    <TableCell>Total</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{(totalPaid / 100000).toFixed(1)}L</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{(totalPending / 100000).toFixed(1)}L</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{(totalOverdue / 100000).toFixed(1)}L</TableCell>
                    <TableCell className="text-right">{vendorPaymentData.reduce((s, v) => s + v.invoiceCount, 0)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  // --- Employee Cost Report ---
  const renderEmployeeCost = () => {
    const totalSalary = employeeCostData.reduce((s, d) => s + d.salary, 0);
    const totalBenefits = employeeCostData.reduce((s, d) => s + d.benefits, 0);
    const totalDeductions = employeeCostData.reduce((s, d) => s + d.deductions, 0);
    const totalHeadcount = employeeCostData.reduce((s, d) => s + d.headcount, 0);
    const totalCost = totalSalary + totalBenefits;
    const avgCostPerEmployee = totalHeadcount > 0 ? Math.round(totalCost / totalHeadcount) : 0;
    const benefitsPct = totalCost > 0 ? ((totalBenefits / totalCost) * 100).toFixed(1) : '0';

    const chartData = employeeCostData.map((d) => ({
      department: d.department,
      salary: d.salary,
      benefits: d.benefits,
      deductions: d.deductions,
    }));

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Employee Cost Report</h1>
            <p className="text-muted-foreground">Total employee costs with salary, benefits, and deductions breakdown</p>
          </div>
          {renderReportActions('Employee Cost Report')}
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/reports" className="hover:text-primary" onClick={(e) => { e.preventDefault(); handleBackToList(); }}>Reports</Link>
          <span>/</span>
          <span className="text-foreground font-medium">Employee Cost</span>
        </div>

        {renderReportFilters(
          <div className="w-full lg:w-[180px]">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Department</label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {mockDepartments.map((d) => (
                  <SelectItem key={d.id} value={d.name}>{d.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {kpiCard('Total Cost', '\u20B9' + totalCost.toLocaleString(), 'Monthly', 'hsl(210, 72%, 36%)')}
          {kpiCard('Avg Cost/Employee', '\u20B9' + avgCostPerEmployee.toLocaleString(), `${totalHeadcount} employees`, 'hsl(142, 64%, 36%)')}
          {kpiCard('Benefits %', benefitsPct + '%', 'Of total cost', 'hsl(38, 92%, 50%)')}
          {kpiCard('Headcount', String(totalHeadcount), 'Active employees', 'hsl(280, 64%, 36%)')}
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Department-wise Cost Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="department" tick={axisTickStyle} />
                <YAxis tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} tick={axisTickStyle} />
                <Tooltip formatter={(value: number) => ['\u20B9' + value.toLocaleString(), '']} contentStyle={tooltipStyle} />
                <Legend />
                <Bar dataKey="salary" stackId="a" fill="hsl(210, 72%, 36%)" name="Salary" radius={[0, 0, 0, 0]} />
                <Bar dataKey="benefits" stackId="a" fill="hsl(142, 64%, 36%)" name="Benefits" radius={[0, 0, 0, 0]} />
                <Bar dataKey="deductions" fill="hsl(0, 72%, 51%)" name="Deductions" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {reportDisplayMode === 'card' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {employeeCostData.map((d) => {
              const deptCost = d.salary + d.benefits;
              return (
                <Card key={d.department}>
                  <CardContent className="pt-4 pb-4">
                    <div className="flex items-center justify-between mb-2">
                      <Link href={`/employees/departments`} className="text-sm font-semibold text-primary hover:underline">{d.department}</Link>
                      <Badge variant="outline">{d.headcount} emp.</Badge>
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between"><span className="text-muted-foreground">Salary</span><span>{'\u20B9'}{d.salary.toLocaleString()}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Benefits</span><span className="text-emerald-600">{'\u20B9'}{d.benefits.toLocaleString()}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Deductions</span><span className="text-red-600">-{'\u20B9'}{d.deductions.toLocaleString()}</span></div>
                      <div className="flex justify-between border-t pt-1 font-bold"><span>Total Cost</span><span>{'\u20B9'}{deptCost.toLocaleString()}</span></div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Department</TableHead>
                    <TableHead className="text-right">Salary</TableHead>
                    <TableHead className="text-right">Benefits</TableHead>
                    <TableHead className="text-right">Deductions</TableHead>
                    <TableHead className="text-right">Total Cost</TableHead>
                    <TableHead className="text-right">Headcount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employeeCostData.map((d) => (
                    <TableRow key={d.department}>
                      <TableCell>
                        <Link href={`/employees/departments`} className="font-medium text-primary hover:underline">{d.department}</Link>
                      </TableCell>
                      <TableCell className="text-right">{'\u20B9'}{d.salary.toLocaleString()}</TableCell>
                      <TableCell className="text-right text-emerald-600">{'\u20B9'}{d.benefits.toLocaleString()}</TableCell>
                      <TableCell className="text-right text-red-600">-{'\u20B9'}{d.deductions.toLocaleString()}</TableCell>
                      <TableCell className="text-right font-bold">{'\u20B9'}{(d.salary + d.benefits).toLocaleString()}</TableCell>
                      <TableCell className="text-right">{d.headcount}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="bg-muted/50 font-bold">
                    <TableCell>Total</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{totalSalary.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{totalBenefits.toLocaleString()}</TableCell>
                    <TableCell className="text-right">-{'\u20B9'}{totalDeductions.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{totalCost.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{totalHeadcount}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  // --- Labour Cost by Site Report ---
  const renderLabourCostBySite = () => {
    const totalLabourCost = labourCostSiteData.reduce((s, d) => s + d.labourCost, 0);
    const totalManDays = labourCostSiteData.reduce((s, d) => s + d.manDays, 0);
    const avgDailyWage = totalManDays > 0 ? Math.round(totalLabourCost / totalManDays) : 0;
    const sitesActive = labourCostSiteData.length;

    const chartData = labourCostSiteData.map((d) => ({
      project: d.project.length > 14 ? d.project.substring(0, 14) + '...' : d.project,
      cost: d.labourCost,
    }));

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Labour Cost by Site Report</h1>
            <p className="text-muted-foreground">Labour costs per project/site with man-day analysis</p>
          </div>
          {renderReportActions('Labour Cost by Site Report')}
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/reports" className="hover:text-primary" onClick={(e) => { e.preventDefault(); handleBackToList(); }}>Reports</Link>
          <span>/</span>
          <span className="text-foreground font-medium">Labour Cost by Site</span>
        </div>

        {renderReportFilters()}

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {kpiCard('Total Labour Cost', '\u20B9' + (totalLabourCost / 100000).toFixed(1) + 'L', 'All sites', 'hsl(210, 72%, 36%)')}
          {kpiCard('Avg Daily Wage', '\u20B9' + avgDailyWage.toLocaleString(), 'Across sites', 'hsl(142, 64%, 36%)')}
          {kpiCard('Total Man-Days', totalManDays.toLocaleString(), 'All sites', 'hsl(38, 92%, 50%)')}
          {kpiCard('Sites Active', String(sitesActive), 'With labour', 'hsl(280, 64%, 36%)')}
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Project-wise Labour Cost
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart layout="vertical" data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis type="number" tickFormatter={rupeeTickFormatter} tick={axisTickStyle} />
                <YAxis type="category" dataKey="project" tick={axisTickStyle} width={120} />
                <Tooltip formatter={rupeeFormatter} contentStyle={tooltipStyle} />
                <Bar dataKey="cost" fill="hsl(38, 92%, 50%)" name="Labour Cost" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {reportDisplayMode === 'card' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {labourCostSiteData.map((d) => (
              <Card key={d.projectId}>
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Link href={`/projects/${d.projectId}`} className="text-sm font-semibold text-primary hover:underline">{d.project}</Link>
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">Labour Cost</span><span className="font-bold">{'\u20B9'}{(d.labourCost / 100000).toFixed(1)}L</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Man-Days</span><span>{d.manDays.toLocaleString()}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Avg Daily Wage</span><span>{'\u20B9'}{d.avgDailyWage.toLocaleString()}</span></div>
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
                  <TableRow>
                    <TableHead>Project</TableHead>
                    <TableHead className="text-right">Labour Cost</TableHead>
                    <TableHead className="text-right">Man-Days</TableHead>
                    <TableHead className="text-right">Avg Daily Wage</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {labourCostSiteData.map((d) => (
                    <TableRow key={d.projectId}>
                      <TableCell>
                        <Link href={`/projects/${d.projectId}`} className="font-medium text-primary hover:underline">{d.project}</Link>
                      </TableCell>
                      <TableCell className="text-right font-bold">{'\u20B9'}{(d.labourCost / 100000).toFixed(1)}L</TableCell>
                      <TableCell className="text-right">{d.manDays.toLocaleString()}</TableCell>
                      <TableCell className="text-right">{'\u20B9'}{d.avgDailyWage.toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="bg-muted/50 font-bold">
                    <TableCell>Total</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{(totalLabourCost / 100000).toFixed(1)}L</TableCell>
                    <TableCell className="text-right">{totalManDays.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{avgDailyWage.toLocaleString()}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  // --- Booking Revenue Report ---
  const renderBookingRevenue = () => {
    const totalBookings = bookingRevenueData.reduce((s, d) => s + d.bookings, 0);
    const totalRevenue = bookingRevenueData.reduce((s, d) => s + d.revenue, 0);
    const avgBookingValue = totalBookings > 0 ? Math.round(totalRevenue / totalBookings) : 0;
    const totalCollections = bookingRevenueData.reduce((s, d) => s + d.collections, 0);
    const collectionRate = totalRevenue > 0 ? ((totalCollections / totalRevenue) * 100).toFixed(1) : '0';

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Booking Revenue Report</h1>
            <p className="text-muted-foreground">Revenue from plot bookings with monthly trend</p>
          </div>
          {renderReportActions('Booking Revenue Report')}
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/reports" className="hover:text-primary" onClick={(e) => { e.preventDefault(); handleBackToList(); }}>Reports</Link>
          <span>/</span>
          <span className="text-foreground font-medium">Booking Revenue</span>
        </div>

        {renderReportFilters()}

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {kpiCard('Total Bookings', String(totalBookings), '6 months', 'hsl(210, 72%, 36%)')}
          {kpiCard('Total Revenue', '\u20B9' + (totalRevenue / 100000).toFixed(1) + 'L', '6 months', 'hsl(142, 64%, 36%)')}
          {kpiCard('Avg Booking Value', '\u20B9' + avgBookingValue.toLocaleString(), 'Per booking', 'hsl(38, 92%, 50%)')}
          {kpiCard('Collection Rate', collectionRate + '%', 'Revenue collected', 'hsl(280, 64%, 36%)')}
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Monthly Booking Revenue Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={bookingRevenueData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" tick={axisTickStyle} />
                <YAxis tickFormatter={rupeeTickFormatter} tick={axisTickStyle} />
                <Tooltip formatter={rupeeFormatter} contentStyle={tooltipStyle} />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="hsl(142, 64%, 36%)" strokeWidth={2} name="Revenue" dot={{ r: 4 }} />
                <Line type="monotone" dataKey="collections" stroke="hsl(210, 72%, 36%)" strokeWidth={2} name="Collections" dot={{ r: 4 }} strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {reportDisplayMode === 'card' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {bookingRevenueData.map((d) => (
              <Card key={d.month}>
                <CardContent className="pt-4 pb-4">
                  <p className="text-sm font-semibold mb-2">{d.month} 2025</p>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">Bookings</span><span className="font-medium">{d.bookings}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Revenue</span><span className="font-medium text-emerald-600">{'\u20B9'}{(d.revenue / 100000).toFixed(1)}L</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Avg Value</span><span>{'\u20B9'}{d.avgValue.toLocaleString()}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Collections</span><span className="text-blue-600">{'\u20B9'}{(d.collections / 100000).toFixed(1)}L</span></div>
                    <div className="flex justify-between border-t pt-1"><span className="text-muted-foreground font-medium">Collection %</span><span className="font-bold">{((d.collections / d.revenue) * 100).toFixed(1)}%</span></div>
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
                  <TableRow>
                    <TableHead>Month</TableHead>
                    <TableHead className="text-right">Bookings</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                    <TableHead className="text-right">Avg Value</TableHead>
                    <TableHead className="text-right">Collections</TableHead>
                    <TableHead className="text-right">Collection %</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bookingRevenueData.map((d) => (
                    <TableRow key={d.month}>
                      <TableCell className="font-medium">{d.month} 2025</TableCell>
                      <TableCell className="text-right">{d.bookings}</TableCell>
                      <TableCell className="text-right text-emerald-600">{'\u20B9'}{(d.revenue / 100000).toFixed(1)}L</TableCell>
                      <TableCell className="text-right">{'\u20B9'}{d.avgValue.toLocaleString()}</TableCell>
                      <TableCell className="text-right">{'\u20B9'}{(d.collections / 100000).toFixed(1)}L</TableCell>
                      <TableCell className="text-right">{((d.collections / d.revenue) * 100).toFixed(1)}%</TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="bg-muted/50 font-bold">
                    <TableCell>Total</TableCell>
                    <TableCell className="text-right">{totalBookings}</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{(totalRevenue / 100000).toFixed(1)}L</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{avgBookingValue.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{(totalCollections / 100000).toFixed(1)}L</TableCell>
                    <TableCell className="text-right">{collectionRate}%</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  // --- Outstanding Payments Report ---
  const renderOutstandingPayments = () => {
    const totalOutstanding = outstandingPaymentsData.reduce((s, d) => s + d.totalOutstanding, 0);
    const totalOverdue = outstandingPaymentsData.reduce((s, d) => s + d.overdue, 0);
    const totalDueThisMonth = outstandingPaymentsData.reduce((s, d) => s + d.dueThisMonth, 0);
    const withOverdue = outstandingPaymentsData.filter((d) => d.avgDaysOverdue > 0);
    const avgDaysOverdue = withOverdue.length > 0 ? Math.round(withOverdue.reduce((s, d) => s + d.avgDaysOverdue, 0) / withOverdue.length) : 0;

    const pieData = [
      { name: 'Overdue', value: totalOverdue },
      { name: 'Due This Month', value: totalDueThisMonth - totalOverdue > 0 ? totalDueThisMonth - totalOverdue : 0 },
      { name: 'Future Dues', value: totalOutstanding - totalDueThisMonth > 0 ? totalOutstanding - totalDueThisMonth : 0 },
    ].filter((d) => d.value > 0);

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Outstanding Payments Report</h1>
            <p className="text-muted-foreground">Pending and overdue payments with buyer-wise breakdown</p>
          </div>
          {renderReportActions('Outstanding Payments Report')}
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/reports" className="hover:text-primary" onClick={(e) => { e.preventDefault(); handleBackToList(); }}>Reports</Link>
          <span>/</span>
          <span className="text-foreground font-medium">Outstanding Payments</span>
        </div>

        {renderReportFilters()}

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {kpiCard('Total Outstanding', '\u20B9' + (totalOutstanding / 100000).toFixed(1) + 'L', 'All buyers', 'hsl(210, 72%, 36%)')}
          {kpiCard('Overdue', '\u20B9' + (totalOverdue / 100000).toFixed(1) + 'L', 'Past due date', 'hsl(0, 72%, 51%)')}
          {kpiCard('Due This Month', '\u20B9' + (totalDueThisMonth / 100000).toFixed(1) + 'L', 'Current month', 'hsl(38, 92%, 50%)')}
          {kpiCard('Avg Days Overdue', String(avgDaysOverdue), 'Overdue buyers', 'hsl(280, 64%, 36%)')}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <PieChartIcon className="w-4 h-4" />
                Outstanding Composition
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <RechartsPie>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value">
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => ['\u20B9' + (value / 100000).toFixed(1) + 'L', '']} contentStyle={tooltipStyle} />
                  <Legend />
                </RechartsPie>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Outstanding Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pieData.map((item, i) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                      <span className="text-sm text-muted-foreground">{item.name}</span>
                    </div>
                    <span className="font-medium text-sm">{'\u20B9'}{(item.value / 100000).toFixed(1)}L</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {reportDisplayMode === 'card' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {outstandingPaymentsData.filter((d) => d.totalOutstanding > 0).map((d) => (
              <Card key={d.buyer}>
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Link href={`/buyers/${d.buyerId}`} className="text-sm font-semibold text-primary hover:underline">{d.buyer}</Link>
                    {d.overdue > 0 && <Badge variant="destructive" className="text-xs ml-auto">Overdue</Badge>}
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">Total Outstanding</span><span className="font-bold">{'\u20B9'}{(d.totalOutstanding / 100000).toFixed(1)}L</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Overdue</span><span className="text-red-600">{'\u20B9'}{(d.overdue / 100000).toFixed(1)}L</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Due This Month</span><span className="text-amber-600">{'\u20B9'}{(d.dueThisMonth / 100000).toFixed(1)}L</span></div>
                    {d.avgDaysOverdue > 0 && (
                      <div className="flex justify-between"><span className="text-muted-foreground">Avg Days Overdue</span><span className="text-red-600 font-medium">{d.avgDaysOverdue} days</span></div>
                    )}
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
                  <TableRow>
                    <TableHead>Buyer</TableHead>
                    <TableHead className="text-right">Total Outstanding</TableHead>
                    <TableHead className="text-right">Overdue</TableHead>
                    <TableHead className="text-right">Due This Month</TableHead>
                    <TableHead className="text-right">Avg Days Overdue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {outstandingPaymentsData.map((d) => (
                    <TableRow key={d.buyer}>
                      <TableCell>
                        <Link href={`/buyers/${d.buyerId}`} className="font-medium text-primary hover:underline">{d.buyer}</Link>
                      </TableCell>
                      <TableCell className="text-right font-bold">{'\u20B9'}{(d.totalOutstanding / 100000).toFixed(1)}L</TableCell>
                      <TableCell className="text-right text-red-600">{'\u20B9'}{(d.overdue / 100000).toFixed(1)}L</TableCell>
                      <TableCell className="text-right text-amber-600">{'\u20B9'}{(d.dueThisMonth / 100000).toFixed(1)}L</TableCell>
                      <TableCell className="text-right">{d.avgDaysOverdue > 0 ? `${d.avgDaysOverdue} days` : '-'}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="bg-muted/50 font-bold">
                    <TableCell>Total</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{(totalOutstanding / 100000).toFixed(1)}L</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{(totalOverdue / 100000).toFixed(1)}L</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{(totalDueThisMonth / 100000).toFixed(1)}L</TableCell>
                    <TableCell className="text-right">{avgDaysOverdue > 0 ? `${avgDaysOverdue} days` : '-'}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  // --- Site-wise Profit Report ---
  const renderSiteProfit = () => {
    const totalRevenue = siteProfitData.reduce((s, d) => s + d.revenue, 0);
    const totalCost = siteProfitData.reduce((s, d) => s + d.cost, 0);
    const totalProfit = siteProfitData.reduce((s, d) => s + d.profit, 0);
    const marginPct = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : '0';

    const chartData = siteProfitData.map((d) => ({
      project: d.project.length > 12 ? d.project.substring(0, 12) + '..' : d.project,
      revenue: d.revenue,
      cost: d.cost,
      profit: d.profit,
    }));

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Site-wise Profit Report</h1>
            <p className="text-muted-foreground">Profit per project with revenue and cost breakdown</p>
          </div>
          {renderReportActions('Site-wise Profit Report')}
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/reports" className="hover:text-primary" onClick={(e) => { e.preventDefault(); handleBackToList(); }}>Reports</Link>
          <span>/</span>
          <span className="text-foreground font-medium">Site-wise Profit</span>
        </div>

        {renderReportFilters()}

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {kpiCard('Total Revenue', '\u20B9' + (totalRevenue / 100000).toFixed(1) + 'L', 'All projects', 'hsl(142, 64%, 36%)')}
          {kpiCard('Total Cost', '\u20B9' + (totalCost / 100000).toFixed(1) + 'L', 'All projects', 'hsl(0, 72%, 51%)')}
          {kpiCard('Gross Profit', '\u20B9' + (totalProfit / 100000).toFixed(1) + 'L', 'All projects', 'hsl(210, 72%, 36%)')}
          {kpiCard('Margin %', marginPct + '%', 'Overall margin', 'hsl(280, 64%, 36%)')}
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Project-wise Revenue vs Cost
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="project" tick={axisTickStyle} />
                <YAxis tickFormatter={rupeeTickFormatter} tick={axisTickStyle} />
                <Tooltip formatter={rupeeFormatter} contentStyle={tooltipStyle} />
                <Legend />
                <Bar dataKey="revenue" fill="hsl(142, 64%, 36%)" name="Revenue" radius={[4, 4, 0, 0]} />
                <Bar dataKey="cost" fill="hsl(0, 72%, 51%)" name="Cost" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" fill="hsl(210, 72%, 36%)" name="Profit" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {reportDisplayMode === 'card' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {siteProfitData.map((d) => {
              const margin = d.revenue > 0 ? ((d.profit / d.revenue) * 100).toFixed(1) : '0';
              return (
                <Card key={d.projectId}>
                  <CardContent className="pt-4 pb-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Link href={`/projects/${d.projectId}`} className="text-sm font-semibold text-primary hover:underline">{d.project}</Link>
                      <Badge variant="outline" className="text-xs ml-auto">{margin}%</Badge>
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between"><span className="text-muted-foreground">Revenue</span><span className="text-emerald-600">{'\u20B9'}{(d.revenue / 100000).toFixed(1)}L</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Cost</span><span className="text-red-600">{'\u20B9'}{(d.cost / 100000).toFixed(1)}L</span></div>
                      <div className="flex justify-between border-t pt-1 font-bold"><span>Profit</span><span className="text-blue-600">{'\u20B9'}{(d.profit / 100000).toFixed(1)}L</span></div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Project</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                    <TableHead className="text-right">Cost</TableHead>
                    <TableHead className="text-right">Profit</TableHead>
                    <TableHead className="text-right">Margin %</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {siteProfitData.map((d) => (
                    <TableRow key={d.projectId}>
                      <TableCell>
                        <Link href={`/projects/${d.projectId}`} className="font-medium text-primary hover:underline">{d.project}</Link>
                      </TableCell>
                      <TableCell className="text-right text-emerald-600">{'\u20B9'}{(d.revenue / 100000).toFixed(1)}L</TableCell>
                      <TableCell className="text-right text-red-600">{'\u20B9'}{(d.cost / 100000).toFixed(1)}L</TableCell>
                      <TableCell className="text-right font-bold text-blue-600">{'\u20B9'}{(d.profit / 100000).toFixed(1)}L</TableCell>
                      <TableCell className="text-right">{((d.profit / d.revenue) * 100).toFixed(1)}%</TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="bg-muted/50 font-bold">
                    <TableCell>Total</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{(totalRevenue / 100000).toFixed(1)}L</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{(totalCost / 100000).toFixed(1)}L</TableCell>
                    <TableCell className="text-right">{'\u20B9'}{(totalProfit / 100000).toFixed(1)}L</TableCell>
                    <TableCell className="text-right">{marginPct}%</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  // -------------------------------------------------------------------------
  // Report router
  // -------------------------------------------------------------------------
  const renderIndividualReport = () => {
    if (!selectedReport) return null;

    switch (selectedReport.id) {
      case 'pnl': return renderProfitAndLoss();
      case 'balance-sheet': return renderBalanceSheet();
      case 'cash-flow': return renderCashFlow();
      case 'project-cost': return renderProjectCost();
      case 'plot-sales': return renderPlotSales();
      case 'salary-disbursement': return renderSalaryDisbursement();
      case 'labour-attendance': return renderLabourAttendance();
      case 'material-stock': return renderMaterialStock();
      case 'wage-sheet': return renderWageSheet();
      case 'vendor-payment': return renderVendorPayment();
      case 'employee-cost': return renderEmployeeCost();
      case 'labour-cost-site': return renderLabourCostBySite();
      case 'booking-revenue': return renderBookingRevenue();
      case 'outstanding-payments': return renderOutstandingPayments();
      case 'site-profit': return renderSiteProfit();
      default: return null;
    }
  };

  // -------------------------------------------------------------------------
  // Main render
  // -------------------------------------------------------------------------
  return (
    <div className="max-w-full space-y-6">
      {initialLoading && <PageLoader />}

      {viewMode === 'list' && renderListView()}

      {viewMode === 'report' && selectedReport && (
        <div className="space-y-6 animate-fade-in">
          {/* Back button */}
          <Button variant="ghost" size="sm" onClick={handleBackToList} className="mb-2">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Reports
          </Button>
          {renderIndividualReport()}
        </div>
      )}
    </div>
  );
}
