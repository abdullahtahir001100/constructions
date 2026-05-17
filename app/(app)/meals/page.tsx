'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PageLoader } from '@/components/ui/page-loader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { UtensilsCrossed, Plus, Search, IndianRupee, Users, Coffee, Sun, Moon, Utensils, Download, TrendingUp, Calendar, ArrowLeft, CreditCard as Edit, Trash2, Eye, Star, Phone, Mail, MapPin, LayoutGrid, List } from 'lucide-react';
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
import { mockMealEntries, mockMealVendors } from '@/lib/mock-data';

type ViewMode = 'list' | 'detail' | 'add' | 'edit' | 'vendor-detail' | 'vendor-add' | 'vendor-edit';

const mealTypeIcons: Record<string, React.ReactNode> = {
  breakfast: <Sun className="w-4 h-4" />,
  lunch: <Utensils className="w-4 h-4" />,
  tea: <Coffee className="w-4 h-4" />,
  dinner: <Moon className="w-4 h-4" />,
};

const mealTypeColors: Record<string, string> = {
  breakfast: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  lunch: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  tea: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/30 dark:text-orange-400',
  dinner: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400',
};

const mealTypeLabels: Record<string, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  tea: 'Tea / Snacks',
  dinner: 'Dinner',
};

const weeklyData = [
  { day: 'Mon', lunch: 165, tea: 165, cost: 15210 },
  { day: 'Tue', lunch: 170, tea: 170, cost: 15650 },
  { day: 'Wed', lunch: 155, tea: 155, cost: 14230 },
  { day: 'Thu', lunch: 193, tea: 193, cost: 17685 },
  { day: 'Fri', lunch: 180, tea: 180, cost: 16500 },
  { day: 'Sat', lunch: 120, tea: 120, cost: 11000 },
];

const budgetData = [
  { project: 'Sunrise Towers', budget: 120000, spent: 95000 },
  { project: 'Metro Heights', budget: 80000, spent: 72000 },
  { project: 'Green Valley Phase 2', budget: 150000, spent: 118000 },
  { project: 'Lake View Residency', budget: 50000, spent: 42000 },
  { project: 'Royal Enclave', budget: 100000, spent: 58000 },
];

const monthlyTrendData = [
  { month: 'Jan', budget: 400000, actual: 380000 },
  { month: 'Feb', budget: 400000, actual: 410000 },
  { month: 'Mar', budget: 420000, actual: 395000 },
  { month: 'Apr', budget: 420000, actual: 430000 },
  { month: 'May', budget: 500000, actual: 385000 },
];

const projects = [
  { id: '1', name: 'Sunrise Towers' },
  { id: '2', name: 'Green Valley Phase 2' },
  { id: '3', name: 'Metro Heights' },
  { id: '4', name: 'Lake View Residency' },
  { id: '5', name: 'Royal Enclave' },
];

export default function MealsPage() {
  const [initialLoading, setInitialLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [activeTab, setActiveTab] = useState('daily');

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);
  const [search, setSearch] = useState('');
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [selectedVendorId, setSelectedVendorId] = useState<string | null>(null);
  const [displayMode, setDisplayMode] = useState<'card' | 'table'>('card');

  // Form state for add/edit meal entry
  const [formProject, setFormProject] = useState('');
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
  const [formMealType, setFormMealType] = useState('');
  const [formHeadCount, setFormHeadCount] = useState('');
  const [formRatePerHead, setFormRatePerHead] = useState('');
  const [formVendor, setFormVendor] = useState('');
  const [formNotes, setFormNotes] = useState('');

  // Form state for add/edit vendor
  const [vendorFormName, setVendorFormName] = useState('');
  const [vendorFormPhone, setVendorFormPhone] = useState('');
  const [vendorFormMealType, setVendorFormMealType] = useState('');
  const [vendorFormRatePerHead, setVendorFormRatePerHead] = useState('');
  const [vendorFormAddress, setVendorFormAddress] = useState('');
  const [vendorFormGstNumber, setVendorFormGstNumber] = useState('');
  const [vendorFormIsActive, setVendorFormIsActive] = useState(true);

  const todayEntries = mockMealEntries.filter(e => e.date === '2025-05-14');
  const todayTotal = todayEntries.reduce((s, e) => s + e.totalCost, 0);
  const todayLunchHeadCount = todayEntries.filter(e => e.mealType === 'lunch').reduce((s, e) => s + e.headCount, 0);
  const monthlyBudget = 500000;
  const monthlySpent = 385000;

  const selectedEntry = mockMealEntries.find(e => e.id === selectedEntryId);
  const selectedVendor = mockMealVendors.find(v => v.id === selectedVendorId);

  const resetMealForm = () => {
    setFormProject('');
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormMealType('');
    setFormHeadCount('');
    setFormRatePerHead('');
    setFormVendor('');
    setFormNotes('');
  };

  const resetVendorForm = () => {
    setVendorFormName('');
    setVendorFormPhone('');
    setVendorFormMealType('');
    setVendorFormRatePerHead('');
    setVendorFormAddress('');
    setVendorFormGstNumber('');
    setVendorFormIsActive(true);
  };

  const handleAddMeal = () => {
    resetMealForm();
    setViewMode('add');
  };

  const handleEditMeal = (entry: typeof mockMealEntries[0]) => {
    setFormProject(entry.project);
    setFormDate(entry.date);
    setFormMealType(entry.mealType);
    setFormHeadCount(String(entry.headCount));
    setFormRatePerHead(String(entry.ratePerHead));
    setFormVendor(entry.vendor);
    setFormNotes(entry.notes || '');
    setViewMode('edit');
  };

  const handleViewMeal = (id: string) => {
    setSelectedEntryId(id);
    setViewMode('detail');
  };

  const handleAddVendor = () => {
    resetVendorForm();
    setViewMode('vendor-add');
  };

  const handleViewVendor = (id: string) => {
    setSelectedVendorId(id);
    setViewMode('vendor-detail');
  };

  const handleEditVendor = (vendor: typeof mockMealVendors[0]) => {
    setVendorFormName(vendor.name);
    setVendorFormPhone(vendor.phone);
    setVendorFormMealType(vendor.mealType);
    setVendorFormRatePerHead(String(vendor.ratePerHead));
    setVendorFormAddress(vendor.address || '');
    setVendorFormGstNumber(vendor.gstNumber || '');
    setVendorFormIsActive(vendor.isActive);
    setViewMode('vendor-edit');
  };

  const handleVendorSelect = (vendorId: string) => {
    const vendor = mockMealVendors.find(v => v.id === vendorId);
    if (vendor) {
      setFormRatePerHead(String(vendor.ratePerHead));
      setFormMealType(vendor.mealType);
    }
    setFormVendor(vendorId);
  };

  const computedTotalCost = (Number(formHeadCount) || 0) * (Number(formRatePerHead) || 0);

  const filteredEntries = todayEntries.filter(e =>
    e.project.toLowerCase().includes(search.toLowerCase()) ||
    e.vendor.toLowerCase().includes(search.toLowerCase()) ||
    e.mealType.toLowerCase().includes(search.toLowerCase())
  );

  // ────────────────────────────────────────────
  // FULL-SCREEN: Add / Edit Meal Entry
  // ────────────────────────────────────────────
  if (viewMode === 'add' || viewMode === 'edit') {
    const isEditing = viewMode === 'edit';
    return (
      <div className="animate-fade-in space-y-6 max-w-full">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => { setViewMode('list'); resetMealForm(); }}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{isEditing ? 'Edit Meal Entry' : 'Add Meal Entry'}</h1>
            <p className="text-muted-foreground">{isEditing ? 'Update the meal entry details' : 'Record a new meal entry for a project'}</p>
          </div>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="max-w-2xl space-y-6">
              <div className="space-y-2">
                <Label>Project</Label>
                <Select value={formProject} onValueChange={setFormProject}>
                  <SelectTrigger><SelectValue placeholder="Select project" /></SelectTrigger>
                  <SelectContent>
                    {projects.map(p => (
                      <SelectItem key={p.id} value={p.name}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input type="date" value={formDate} onChange={e => setFormDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Meal Type</Label>
                  <Select value={formMealType} onValueChange={setFormMealType}>
                    <SelectTrigger><SelectValue placeholder="Select meal type" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="breakfast">Breakfast</SelectItem>
                      <SelectItem value="lunch">Lunch</SelectItem>
                      <SelectItem value="tea">Tea / Snacks</SelectItem>
                      <SelectItem value="dinner">Dinner</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Head Count</Label>
                  <Input type="number" placeholder="0" value={formHeadCount} onChange={e => setFormHeadCount(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Rate per Head (&#x20B9;)</Label>
                  <Input type="number" placeholder="0" value={formRatePerHead} onChange={e => setFormRatePerHead(e.target.value)} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Vendor</Label>
                <Select value={formVendor} onValueChange={handleVendorSelect}>
                  <SelectTrigger><SelectValue placeholder="Select vendor" /></SelectTrigger>
                  <SelectContent>
                    {mockMealVendors.filter(v => v.isActive).map(v => (
                      <SelectItem key={v.id} value={v.id}>{v.name} — &#x20B9;{v.ratePerHead}/{v.mealType}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {formVendor && (
                <div className="rounded-lg border bg-muted/30 p-3 text-sm text-muted-foreground">
                  Auto-filled rate from vendor: &#x20B9;{mockMealVendors.find(v => v.id === formVendor)?.ratePerHead || '—'} per head
                </div>
              )}

              <div className="space-y-2">
                <Label>Notes</Label>
                <Input placeholder="Optional notes..." value={formNotes} onChange={e => setFormNotes(e.target.value)} />
              </div>

              <Separator />

              <div className="rounded-lg border bg-muted/30 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground">Total Cost</span>
                  <span className="text-2xl font-bold">{'\u20B9'}{computedTotalCost.toLocaleString()}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {formHeadCount || 0} heads × {'\u20B9'}{formRatePerHead || 0} per head
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <Button variant="outline" onClick={() => { setViewMode('list'); resetMealForm(); }}>Cancel</Button>
                <Button onClick={() => { setViewMode('list'); resetMealForm(); }}>
                  {isEditing ? 'Update Entry' : 'Save Entry'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ────────────────────────────────────────────
  // FULL-SCREEN: View Meal Detail
  // ────────────────────────────────────────────
  if (viewMode === 'detail' && selectedEntry) {
    return (
      <div className="animate-fade-in space-y-6 max-w-full">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setViewMode('list')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Meal Entry Details</h1>
            <p className="text-muted-foreground">{selectedEntry.project} — {selectedEntry.date}</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${mealTypeColors[selectedEntry.mealType]?.split(' ')[0]}`}>
                  {mealTypeIcons[selectedEntry.mealType]}
                </div>
                <div>
                  <CardTitle>{selectedEntry.project}</CardTitle>
                  <CardDescription>{selectedEntry.date}</CardDescription>
                </div>
              </div>
              <Badge className={mealTypeColors[selectedEntry.mealType]} variant="outline">
                {mealTypeLabels[selectedEntry.mealType] || selectedEntry.mealType}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Meal Type</p>
                <div className="flex items-center gap-2 font-medium">
                  {mealTypeIcons[selectedEntry.mealType]}
                  {mealTypeLabels[selectedEntry.mealType] || selectedEntry.mealType}
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Head Count</p>
                <p className="font-medium flex items-center gap-2"><Users className="w-4 h-4 text-muted-foreground" />{selectedEntry.headCount}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Rate per Head</p>
                <p className="font-medium flex items-center gap-2"><IndianRupee className="w-4 h-4 text-muted-foreground" />{selectedEntry.ratePerHead}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Total Cost</p>
                <p className="text-xl font-bold flex items-center gap-2"><IndianRupee className="w-5 h-5 text-muted-foreground" />{selectedEntry.totalCost.toLocaleString()}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Vendor</p>
                <p className="font-medium">{selectedEntry.vendor}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Project</p>
                <p className="font-medium">{selectedEntry.project}</p>
              </div>
            </div>

            {selectedEntry.notes && (
              <>
                <Separator />
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Notes</p>
                  <p className="text-sm">{selectedEntry.notes}</p>
                </div>
              </>
            )}

            <Separator />

            <div className="flex gap-3">
              <Button onClick={() => handleEditMeal(selectedEntry)}>
                <Edit className="w-4 h-4 mr-2" />Edit Entry
              </Button>
              <Button variant="outline" className="text-destructive hover:text-destructive">
                <Trash2 className="w-4 h-4 mr-2" />Delete
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ────────────────────────────────────────────
  // FULL-SCREEN: Vendor Detail
  // ────────────────────────────────────────────
  if (viewMode === 'vendor-detail' && selectedVendor) {
    const vendorEntries = mockMealEntries.filter(e => e.vendor === selectedVendor.name);
    const totalSpentWithVendor = vendorEntries.reduce((s, e) => s + e.totalCost, 0);

    return (
      <div className="animate-fade-in space-y-6 max-w-full">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setViewMode('list')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{selectedVendor.name}</h1>
            <p className="text-muted-foreground">Vendor Details</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Vendor Information</CardTitle>
              <Badge variant={selectedVendor.isActive ? 'default' : 'secondary'}>
                {selectedVendor.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Vendor Name</p>
                <p className="font-medium">{selectedVendor.name}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Phone</p>
                <p className="font-medium flex items-center gap-2"><Phone className="w-4 h-4 text-muted-foreground" />{selectedVendor.phone}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Meal Type</p>
                <div className="flex items-center gap-2 font-medium">
                  {mealTypeIcons[selectedVendor.mealType]}
                  {mealTypeLabels[selectedVendor.mealType] || selectedVendor.mealType}
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Rate per Head</p>
                <p className="font-medium flex items-center gap-2"><IndianRupee className="w-4 h-4 text-muted-foreground" />{selectedVendor.ratePerHead}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Address</p>
                <p className="font-medium flex items-center gap-2"><MapPin className="w-4 h-4 text-muted-foreground" />{selectedVendor.address || 'N/A'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">GST Number</p>
                <p className="font-medium text-sm">{selectedVendor.gstNumber || 'N/A'}</p>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-4">
              <Card className="border-dashed">
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground">Total Entries</p>
                  <p className="text-xl font-bold">{vendorEntries.length}</p>
                </CardContent>
              </Card>
              <Card className="border-dashed">
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground">Total Spent</p>
                  <p className="text-xl font-bold">{'\u20B9'}{totalSpentWithVendor.toLocaleString()}</p>
                </CardContent>
              </Card>
            </div>

            <Separator />

            <div className="flex gap-3">
              <Button onClick={() => handleEditVendor(selectedVendor)}>
                <Edit className="w-4 h-4 mr-2" />Edit Vendor
              </Button>
              <Button variant="outline" className="text-destructive hover:text-destructive">
                <Trash2 className="w-4 h-4 mr-2" />Delete
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ────────────────────────────────────────────
  // FULL-SCREEN: Add / Edit Vendor
  // ────────────────────────────────────────────
  if (viewMode === 'vendor-add' || viewMode === 'vendor-edit') {
    const isEditing = viewMode === 'vendor-edit';
    return (
      <div className="animate-fade-in space-y-6 max-w-full">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => { setViewMode('list'); resetVendorForm(); }}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{isEditing ? 'Edit Vendor' : 'Add Vendor'}</h1>
            <p className="text-muted-foreground">{isEditing ? 'Update vendor information' : 'Register a new meal vendor'}</p>
          </div>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="max-w-2xl space-y-6">
              <div className="space-y-2">
                <Label>Vendor Name</Label>
                <Input placeholder="Enter vendor name" value={vendorFormName} onChange={e => setVendorFormName(e.target.value)} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input placeholder="+91 98765 00000" value={vendorFormPhone} onChange={e => setVendorFormPhone(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Meal Type</Label>
                  <Select value={vendorFormMealType} onValueChange={setVendorFormMealType}>
                    <SelectTrigger><SelectValue placeholder="Select meal type" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="breakfast">Breakfast</SelectItem>
                      <SelectItem value="lunch">Lunch</SelectItem>
                      <SelectItem value="tea">Tea / Snacks</SelectItem>
                      <SelectItem value="dinner">Dinner</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Rate per Head (&#x20B9;)</Label>
                  <Input type="number" placeholder="0" value={vendorFormRatePerHead} onChange={e => setVendorFormRatePerHead(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={vendorFormIsActive ? 'active' : 'inactive'} onValueChange={v => setVendorFormIsActive(v === 'active')}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Address</Label>
                <Input placeholder="Enter address" value={vendorFormAddress} onChange={e => setVendorFormAddress(e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label>GST Number</Label>
                <Input placeholder="e.g. 06AABCR1234R1ZM" value={vendorFormGstNumber} onChange={e => setVendorFormGstNumber(e.target.value)} />
              </div>

              <Separator />

              <div className="flex gap-3 pt-2">
                <Button variant="outline" onClick={() => { setViewMode('list'); resetVendorForm(); }}>Cancel</Button>
                <Button onClick={() => { setViewMode('list'); resetVendorForm(); }}>
                  {isEditing ? 'Update Vendor' : 'Save Vendor'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ────────────────────────────────────────────
  // MAIN LIST VIEW with Tabs
  // ────────────────────────────────────────────
  return (
    <div className="space-y-6 animate-fade-in max-w-full">
      {initialLoading && <PageLoader />}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Meal Tracking</h1>
          <p className="text-muted-foreground">Track lunch, tea, and meal expenses across sites</p>
        </div>
        <Button onClick={handleAddMeal}>
          <Plus className="w-4 h-4 mr-2" />Add Meal Entry
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Today&apos;s Cost</p>
                <p className="text-xl font-bold">{'\u20B9'}{todayTotal.toLocaleString()}</p>
              </div>
              <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
                <IndianRupee className="w-5 h-5 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Lunch Head Count</p>
                <p className="text-xl font-bold">{todayLunchHeadCount}</p>
              </div>
              <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/30">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Monthly Spent</p>
                <p className="text-xl font-bold">{'\u20B9'}{(monthlySpent / 1000).toFixed(0)}K</p>
              </div>
              <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30">
                <TrendingUp className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Budget Remaining</p>
                <p className="text-xl font-bold">{'\u20B9'}{((monthlyBudget - monthlySpent) / 1000).toFixed(0)}K</p>
              </div>
              <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/30">
                <Calendar className="w-5 h-5 text-rose-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="daily">Daily Tracking</TabsTrigger>
          <TabsTrigger value="weekly">Weekly Report</TabsTrigger>
          <TabsTrigger value="vendors">Vendors</TabsTrigger>
          <TabsTrigger value="budget">Budget Analysis</TabsTrigger>
        </TabsList>

        {/* ── DAILY TRACKING ── */}
        <TabsContent value="daily" className="mt-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search entries..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Input type="date" defaultValue="2025-05-14" className="w-[150px]" />
            <div className="flex items-center border rounded-lg">
              <Button variant={displayMode === 'card' ? 'secondary' : 'ghost'} size="icon" className="rounded-r-none" onClick={() => setDisplayMode('card')}>
                <LayoutGrid className="w-4 h-4" />
              </Button>
              <Button variant={displayMode === 'table' ? 'secondary' : 'ghost'} size="icon" className="rounded-l-none" onClick={() => setDisplayMode('table')}>
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
          {displayMode === 'card' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredEntries.map((e) => (
              <Card
                key={e.id}
                className="hover:shadow-md transition-all cursor-pointer"
                onClick={() => handleViewMeal(e.id)}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      {mealTypeIcons[e.mealType]}
                      <Badge className={mealTypeColors[e.mealType]} variant="outline">
                        {mealTypeLabels[e.mealType] || e.mealType}
                      </Badge>
                    </div>
                    <span className="text-xs text-muted-foreground">{e.date}</span>
                  </div>
                  <h3 className="text-lg font-bold mb-3">{e.vendor}</h3>
                  <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Head Count</p>
                      <p className="font-medium">{e.headCount}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Per-head Cost</p>
                      <p className="font-medium">{'\u20B9'}{e.ratePerHead}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Total Cost</p>
                      <p className="font-bold text-lg">{'\u20B9'}{e.totalCost.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Project</p>
                      <Badge variant="outline" className="text-xs font-normal">{e.project}</Badge>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-1 pt-3 border-t">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(ev) => { ev.stopPropagation(); handleViewMeal(e.id); }}>
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(ev) => { ev.stopPropagation(); handleEditMeal(e); }}>
                      <Edit className="w-4 h-4" />
                    </Button>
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
                      <TableHead className="text-xs font-medium">Type</TableHead>
                      <TableHead className="text-xs font-medium">Vendor</TableHead>
                      <TableHead className="text-xs font-medium text-right">Head Count</TableHead>
                      <TableHead className="text-xs font-medium text-right">Per-Head</TableHead>
                      <TableHead className="text-xs font-medium text-right">Total</TableHead>
                      <TableHead className="text-xs font-medium">Project</TableHead>
                      <TableHead className="text-xs font-medium w-24">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEntries.map((e) => (
                      <TableRow key={e.id} className="cursor-pointer hover:bg-muted/30" onClick={() => handleViewMeal(e.id)}>
                        <TableCell className="text-sm">{e.date}</TableCell>
                        <TableCell><Badge className={mealTypeColors[e.mealType]} variant="outline">{mealTypeLabels[e.mealType] || e.mealType}</Badge></TableCell>
                        <TableCell className="font-medium text-sm">{e.vendor}</TableCell>
                        <TableCell className="text-sm text-right">{e.headCount}</TableCell>
                        <TableCell className="text-sm text-right">{'\u20B9'}{e.ratePerHead}</TableCell>
                        <TableCell className="text-sm text-right font-bold">{'\u20B9'}{e.totalCost.toLocaleString()}</TableCell>
                        <TableCell className="text-sm">{e.project}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1" onClick={(ev) => ev.stopPropagation()}>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleViewMeal(e.id)}><Eye className="w-3.5 h-3.5" /></Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEditMeal(e)}><Edit className="w-3.5 h-3.5" /></Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
          {filteredEntries.length > 0 && (
            <div className="mt-4 flex items-center justify-end gap-4 text-sm font-medium">
              <span className="text-muted-foreground">Total: {todayLunchHeadCount} heads</span>
              <span>{'\u20B9'}{todayTotal.toLocaleString()}</span>
            </div>
          )}
        </TabsContent>

        {/* ── WEEKLY REPORT ── */}
        <TabsContent value="weekly" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Weekly Meal Report</CardTitle>
                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />Export
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="day" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                  <YAxis tickFormatter={(v) => `${v}`} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                  <Legend />
                  <Bar dataKey="lunch" fill="hsl(142, 64%, 36%)" name="Lunch Count" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="tea" fill="hsl(38, 92%, 50%)" name="Tea Count" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
              <div className="mt-6">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="text-xs font-medium">Day</TableHead>
                      <TableHead className="text-xs font-medium text-right">Lunch Count</TableHead>
                      <TableHead className="text-xs font-medium text-right">Tea Count</TableHead>
                      <TableHead className="text-xs font-medium text-right">Total Cost</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {weeklyData.map((d) => (
                      <TableRow key={d.day}>
                        <TableCell className="font-medium">{d.day}</TableCell>
                        <TableCell className="text-right">{d.lunch}</TableCell>
                        <TableCell className="text-right">{d.tea}</TableCell>
                        <TableCell className="text-right font-medium">{'\u20B9'}{d.cost.toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── VENDORS ── */}
        <TabsContent value="vendors" className="mt-4">
          <div className="flex items-center justify-between mb-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search vendors..." className="pl-9" />
            </div>
            <Button onClick={handleAddVendor}>
              <Plus className="w-4 h-4 mr-2" />Add Vendor
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {mockMealVendors.map((v) => (
              <Card
                key={v.id}
                className="hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => handleViewVendor(v.id)}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold">{v.name}</h3>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                        <Phone className="w-3 h-3" />{v.phone}
                      </p>
                    </div>
                    <Badge variant={v.isActive ? 'default' : 'secondary'} className="text-xs">
                      {v.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">Meal Type</p>
                      <div className="flex items-center gap-1.5 font-medium capitalize">
                        {mealTypeIcons[v.mealType]}
                        {mealTypeLabels[v.mealType] || v.mealType}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Rate/Head</p>
                      <p className="font-medium">{'\u20B9'}{v.ratePerHead}</p>
                    </div>
                  </div>
                  {v.address && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-3 pt-3 border-t">
                      <MapPin className="w-3 h-3" />{v.address}
                    </p>
                  )}
                  <div className="mt-3 pt-3 border-t flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1" onClick={(ev) => { ev.stopPropagation(); handleViewVendor(v.id); }}>
                      <Eye className="w-3 h-3 mr-1" />View
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1" onClick={(ev) => { ev.stopPropagation(); handleEditVendor(v); }}>
                      <Edit className="w-3 h-3 mr-1" />Edit
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ── BUDGET ANALYSIS ── */}
        <TabsContent value="budget" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Budget vs Actual — May 2025</CardTitle>
                <CardDescription>Project-wise meal budget utilization</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {budgetData.map((p) => {
                    const pct = (p.spent / p.budget) * 100;
                    return (
                      <div key={p.project} className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">{p.project}</span>
                          <span className="text-muted-foreground">
                            {'\u20B9'}{(p.spent / 1000).toFixed(0)}K / {'\u20B9'}{(p.budget / 1000).toFixed(0)}K
                          </span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${Math.min(pct, 100)}%`,
                              backgroundColor: pct > 90 ? 'hsl(0, 72%, 51%)' : pct > 70 ? 'hsl(38, 92%, 50%)' : 'hsl(142, 64%, 36%)',
                            }}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground text-right">{pct.toFixed(0)}% utilized</p>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Monthly Trend</CardTitle>
                <CardDescription>Budget vs actual spending over months</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={monthlyTrendData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                    <YAxis
                      tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`}
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    />
                    <Tooltip
                      formatter={(value: number) => [`\u20B9${(value / 1000).toFixed(0)}K`, '']}
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend />
                    <Bar dataKey="budget" fill="hsl(210, 15%, 88%)" name="Budget" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="actual" fill="hsl(210, 72%, 36%)" name="Actual" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
