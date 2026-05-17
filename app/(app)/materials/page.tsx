'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageLoader } from '@/components/ui/page-loader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Package, Plus, Search, TriangleAlert as AlertTriangle, IndianRupee, Warehouse, ArrowDownToLine, ArrowLeft, CreditCard as Edit, Trash2, Eye, Download, LayoutGrid, List } from 'lucide-react';
import { mockMaterials } from '@/lib/mock-data';

type ViewMode = 'list' | 'detail' | 'add' | 'edit';

const categories = ['Cement', 'Steel', 'Bricks', 'Aggregates', 'Plumbing', 'Electrical', 'Finishing', 'Carpentry', 'Safety'];

const categoryColors: Record<string, string> = {
  Cement: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-950/30 dark:text-slate-400',
  Steel: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400',
  Bricks: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/30 dark:text-orange-400',
  Aggregates: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400',
  Plumbing: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/30 dark:text-teal-400',
  Electrical: 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950/30 dark:text-yellow-400',
  Finishing: 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/30 dark:text-pink-400',
  Carpentry: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400',
  Safety: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400',
};

const categoryCardColors: Record<string, string> = {
  Cement: 'from-slate-50 to-slate-100 dark:from-slate-950/40 dark:to-slate-900/40',
  Steel: 'from-blue-50 to-blue-100 dark:from-blue-950/40 dark:to-blue-900/40',
  Bricks: 'from-orange-50 to-orange-100 dark:from-orange-950/40 dark:to-orange-900/40',
  Aggregates: 'from-amber-50 to-amber-100 dark:from-amber-950/40 dark:to-amber-900/40',
  Plumbing: 'from-teal-50 to-teal-100 dark:from-teal-950/40 dark:to-teal-900/40',
  Electrical: 'from-yellow-50 to-yellow-100 dark:from-yellow-950/40 dark:to-yellow-900/40',
  Finishing: 'from-pink-50 to-pink-100 dark:from-pink-950/40 dark:to-pink-900/40',
  Carpentry: 'from-emerald-50 to-emerald-100 dark:from-emerald-950/40 dark:to-emerald-900/40',
  Safety: 'from-red-50 to-red-100 dark:from-red-950/40 dark:to-red-900/40',
};

interface MaterialForm {
  name: string;
  category: string;
  unit: string;
  standardRate: string;
  minStock: string;
  currentStock: string;
  project: string;
  description: string;
}

const emptyForm: MaterialForm = {
  name: '',
  category: '',
  unit: '',
  standardRate: '',
  minStock: '',
  currentStock: '',
  project: '',
  description: '',
};

export default function MaterialsPage() {
  const [initialLoading, setInitialLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedMaterial, setSelectedMaterial] = useState<typeof mockMaterials[0] | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('inventory');
  const [form, setForm] = useState<MaterialForm>(emptyForm);
  const [displayMode, setDisplayMode] = useState<'card' | 'table'>('card');

  const filtered = mockMaterials.filter((m) => {
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase()) || m.category.toLowerCase().includes(search.toLowerCase());
    const matchCategory = categoryFilter === 'all' || m.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  const lowStockItems = mockMaterials.filter(m => m.currentStock <= m.minStock);
  const totalValue = mockMaterials.reduce((s, m) => s + (m.currentStock * m.standardRate), 0);

  const handleRowClick = (material: typeof mockMaterials[0]) => {
    setSelectedMaterial(material);
    setViewMode('detail');
  };

  const handleAdd = () => {
    setForm(emptyForm);
    setViewMode('add');
  };

  const handleEdit = (material: typeof mockMaterials[0]) => {
    setForm({
      name: material.name,
      category: material.category,
      unit: material.unit,
      standardRate: String(material.standardRate),
      minStock: String(material.minStock),
      currentStock: String(material.currentStock),
      project: material.project,
      description: material.description,
    });
    setSelectedMaterial(material);
    setViewMode('edit');
  };

  const handleBack = () => {
    setViewMode('list');
    setSelectedMaterial(null);
  };

  // ── DETAIL VIEW ──
  if (viewMode === 'detail' && selectedMaterial) {
    const m = selectedMaterial;
    const isLow = m.currentStock <= m.minStock;
    const stockPercent = Math.min((m.currentStock / m.minStock) * 100, 200);
    const inventoryValue = m.currentStock * m.standardRate;

    return (
      <div className="animate-fade-in space-y-6 max-w-full">
        {initialLoading && <PageLoader />}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={handleBack}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{m.name}</h1>
              <div className="flex items-center gap-2 mt-1">
                <Badge className={categoryColors[m.category]} variant="outline">{m.category}</Badge>
                {isLow && <Badge variant="destructive" className="text-xs"><AlertTriangle className="w-3 h-3 mr-1" />Low Stock</Badge>}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm"><Download className="w-4 h-4 mr-2" />Export</Button>
            <Button size="sm" onClick={() => handleEdit(m)}><Edit className="w-4 h-4 mr-2" />Edit</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/30"><Package className="w-5 h-5 text-blue-600" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Current Stock</p>
                  <p className="text-xl font-bold">{m.currentStock.toLocaleString()} <span className="text-sm font-normal text-muted-foreground">{m.unit}</span></p>
                </div>
              </div>
              <div className="mt-3">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Stock Level</span>
                  <span className={isLow ? 'text-rose-600 font-medium' : 'text-emerald-600 font-medium'}>{isLow ? 'Below Minimum' : 'OK'}</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div className={`h-full rounded-full transition-all ${isLow ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min(stockPercent, 100)}%` }} />
                </div>
                <div className="flex justify-between text-xs mt-1 text-muted-foreground">
                  <span>0</span>
                  <span>Min: {m.minStock.toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30"><IndianRupee className="w-5 h-5 text-emerald-600" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Inventory Value</p>
                  <p className="text-xl font-bold">{'\u20B9'}{inventoryValue.toLocaleString()}</p>
                </div>
              </div>
              <Separator className="my-3" />
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Standard Rate</p>
                  <p className="font-medium">{'\u20B9'}{m.standardRate.toLocaleString()}/{m.unit}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Min Stock Level</p>
                  <p className="font-medium">{m.minStock.toLocaleString()} {m.unit}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30"><Warehouse className="w-5 h-5 text-amber-600" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Project</p>
                  <p className="text-lg font-bold">{m.project}</p>
                </div>
              </div>
              <Separator className="my-3" />
              <div className="text-sm">
                <p className="text-xs text-muted-foreground mb-1">Description</p>
                <p className="text-muted-foreground">{m.description || 'No description available'}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {isLow && (
          <Card className="border-rose-200 dark:border-rose-800">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/30"><AlertTriangle className="w-5 h-5 text-rose-600" /></div>
                  <div>
                    <p className="font-semibold text-rose-700 dark:text-rose-400">Low Stock Alert</p>
                    <p className="text-sm text-muted-foreground">Current stock is below the minimum level. Shortage of <span className="font-medium text-rose-600">{(m.minStock - m.currentStock).toLocaleString()} {m.unit}</span></p>
                  </div>
                </div>
                <Button size="sm" className="bg-rose-600 hover:bg-rose-700"><ArrowDownToLine className="w-4 h-4 mr-2" />Reorder Now</Button>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Material Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Material ID</p>
                <p className="text-sm font-medium font-mono">MAT-{m.id.padStart(4, '0')}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Material Name</p>
                <p className="text-sm font-medium">{m.name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Category</p>
                <Badge className={categoryColors[m.category]} variant="outline">{m.category}</Badge>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Unit</p>
                <p className="text-sm font-medium">{m.unit}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Standard Rate</p>
                <p className="text-sm font-medium">{'\u20B9'}{m.standardRate.toLocaleString()}/{m.unit}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Current Stock</p>
                <p className={`text-sm font-medium ${isLow ? 'text-rose-600' : ''}`}>{m.currentStock.toLocaleString()} {m.unit}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Minimum Stock</p>
                <p className="text-sm font-medium">{m.minStock.toLocaleString()} {m.unit}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Inventory Value</p>
                <p className="text-sm font-medium">{'\u20B9'}{inventoryValue.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── ADD/EDIT FORM ──
  if (viewMode === 'add' || viewMode === 'edit') {
    const isEditing = viewMode === 'edit';
    const title = isEditing ? 'Edit Material' : 'Add New Material';
    const subtitle = isEditing ? 'Update material information' : 'Add a new material to your inventory';

    return (
      <div className="animate-fade-in space-y-6 max-w-full">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={handleBack}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            <p className="text-muted-foreground">{subtitle}</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Material Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Material Name</Label>
                <Input id="name" placeholder="e.g. OPC Cement (53 Grade)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="unit">Unit</Label>
                <Input id="unit" placeholder="e.g. bags, tons, pcs" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="project">Project</Label>
                <Input id="project" placeholder="e.g. Sunrise Towers" value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="standardRate">Standard Rate ({'\u20B9'})</Label>
                <Input id="standardRate" type="number" placeholder="0" value={form.standardRate} onChange={(e) => setForm({ ...form, standardRate: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="minStock">Minimum Stock Level</Label>
                <Input id="minStock" type="number" placeholder="0" value={form.minStock} onChange={(e) => setForm({ ...form, minStock: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currentStock">Current Stock</Label>
                <Input id="currentStock" type="number" placeholder="0" value={form.currentStock} onChange={(e) => setForm({ ...form, currentStock: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input id="description" placeholder="Brief description of the material" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <Button variant="outline" onClick={handleBack}>
                <Trash2 className="w-4 h-4 mr-2" />
                Cancel
              </Button>
              <div className="flex items-center gap-3">
                <Button variant="outline" onClick={handleBack}>Discard</Button>
                <Button onClick={() => { handleBack(); }}>
                  {isEditing ? 'Save Changes' : 'Add Material'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── LIST VIEW ──
  return (
    <div className="animate-fade-in space-y-6 max-w-full">
      {initialLoading && <PageLoader />}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Materials</h1>
          <p className="text-muted-foreground">Manage material master, inventory, and stock levels</p>
        </div>
        <Button onClick={handleAdd}><Plus className="w-4 h-4 mr-2" />Add Material</Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Materials</p>
                <p className="text-xl font-bold">{mockMaterials.length}</p>
              </div>
              <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/30"><Package className="w-5 h-5 text-blue-600" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Low Stock Alerts</p>
                <p className="text-xl font-bold text-rose-600">{lowStockItems.length}</p>
              </div>
              <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/30"><AlertTriangle className="w-5 h-5 text-rose-600" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Inventory Value</p>
                <p className="text-xl font-bold">{'\u20B9'}{(totalValue / 100000).toFixed(1)}L</p>
              </div>
              <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30"><IndianRupee className="w-5 h-5 text-emerald-600" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Categories</p>
                <p className="text-xl font-bold">{categories.length}</p>
              </div>
              <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30"><Warehouse className="w-5 h-5 text-amber-600" /></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="low-stock">Low Stock Alerts</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
        </TabsList>

        <div className="flex items-center gap-3 mt-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search materials..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[160px]"><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="flex items-center border rounded-lg">
            <Button variant={displayMode === 'card' ? 'secondary' : 'ghost'} size="icon" className="rounded-r-none" onClick={() => setDisplayMode('card')}>
              <LayoutGrid className="w-4 h-4" />
            </Button>
            <Button variant={displayMode === 'table' ? 'secondary' : 'ghost'} size="icon" className="rounded-l-none" onClick={() => setDisplayMode('table')}>
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* ── INVENTORY TAB ── */}
        <TabsContent value="inventory" className="mt-4">
          {displayMode === 'card' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((m) => {
              const isLow = m.currentStock <= m.minStock;
              return (
                <Card
                  key={m.id}
                  className={`hover:shadow-md transition-all cursor-pointer ${isLow ? 'border-rose-200 dark:border-rose-800' : ''}`}
                  onClick={() => handleRowClick(m)}
                >
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <Badge className={categoryColors[m.category]} variant="outline">{m.category}</Badge>
                      {isLow ? (
                        <Badge variant="destructive" className="text-xs">
                          <AlertTriangle className="w-3 h-3 mr-1" />Low
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400">OK</Badge>
                      )}
                    </div>
                    <h3 className="text-lg font-bold mb-3">{m.name}</h3>
                    <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Unit</p>
                        <p className="font-medium">{m.unit}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Price per Unit</p>
                        <p className="font-medium">{'\u20B9'}{m.standardRate.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Quantity in Stock</p>
                        <p className={`font-medium ${isLow ? 'text-rose-600' : ''}`}>{m.currentStock.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Reorder Level</p>
                        <p className="font-medium text-muted-foreground">{m.minStock.toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t">
                      <div className="text-sm">
                        <span className="text-muted-foreground">Value: </span>
                        <span className="font-medium">{'\u20B9'}{(m.currentStock * m.standardRate).toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(ev) => { ev.stopPropagation(); handleRowClick(m); }}>
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(ev) => { ev.stopPropagation(); handleEdit(m); }}>
                          <Edit className="w-4 h-4" />
                        </Button>
                      </div>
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
                    <TableRow className="bg-muted/50">
                      <TableHead className="text-xs font-medium">Name</TableHead>
                      <TableHead className="text-xs font-medium">Category</TableHead>
                      <TableHead className="text-xs font-medium">Unit</TableHead>
                      <TableHead className="text-xs font-medium text-right">Stock</TableHead>
                      <TableHead className="text-xs font-medium text-right">Reorder Level</TableHead>
                      <TableHead className="text-xs font-medium text-right">Price</TableHead>
                      <TableHead className="text-xs font-medium text-right">Value</TableHead>
                      <TableHead className="text-xs font-medium w-24">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((m) => {
                      const isLow = m.currentStock <= m.minStock;
                      return (
                        <TableRow key={m.id} className="cursor-pointer hover:bg-muted/30" onClick={() => handleRowClick(m)}>
                          <TableCell className="font-medium text-sm">{m.name}</TableCell>
                          <TableCell><Badge className={categoryColors[m.category]} variant="outline">{m.category}</Badge></TableCell>
                          <TableCell className="text-sm">{m.unit}</TableCell>
                          <TableCell className={`text-sm text-right ${isLow ? 'text-rose-600 font-medium' : ''}`}>{m.currentStock.toLocaleString()}</TableCell>
                          <TableCell className="text-sm text-right text-muted-foreground">{m.minStock.toLocaleString()}</TableCell>
                          <TableCell className="text-sm text-right">{'\u20B9'}{m.standardRate.toLocaleString()}</TableCell>
                          <TableCell className="text-sm text-right font-medium">{'\u20B9'}{(m.currentStock * m.standardRate).toLocaleString()}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleRowClick(m)}><Eye className="w-3.5 h-3.5" /></Button>
                              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(m)}><Edit className="w-3.5 h-3.5" /></Button>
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
        </TabsContent>

        {/* ── LOW STOCK TAB ── */}
        <TabsContent value="low-stock" className="mt-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold">Low Stock Alerts</h2>
            <Badge variant="destructive">{lowStockItems.length} items below minimum</Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {lowStockItems.map((m) => {
              const isLow = true;
              const shortage = m.minStock - m.currentStock;
              return (
                <Card
                  key={m.id}
                  className="hover:shadow-md transition-all cursor-pointer border-rose-200 dark:border-rose-800"
                  onClick={() => handleRowClick(m)}
                >
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <Badge className={categoryColors[m.category]} variant="outline">{m.category}</Badge>
                      <Badge variant="destructive" className="text-xs">
                        <AlertTriangle className="w-3 h-3 mr-1" />Low
                      </Badge>
                    </div>
                    <h3 className="text-lg font-bold mb-3">{m.name}</h3>
                    <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Current Stock</p>
                        <p className="font-medium text-rose-600">{m.currentStock.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Minimum</p>
                        <p className="font-medium">{m.minStock.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Shortage</p>
                        <p className="font-bold text-rose-600">{shortage.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Value at Risk</p>
                        <p className="font-medium">{'\u20B9'}{(shortage * m.standardRate).toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t">
                      <div className="text-xs text-muted-foreground">{m.project}</div>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(ev) => { ev.stopPropagation(); handleRowClick(m); }}>
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(ev) => { ev.stopPropagation(); handleEdit(m); }}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={(ev) => { ev.stopPropagation(); }}>
                          <ArrowDownToLine className="w-3.5 h-3.5 mr-1" />Reorder
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* ── CATEGORIES TAB ── */}
        <TabsContent value="categories" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {categories.map((cat) => {
              const items = mockMaterials.filter(m => m.category === cat);
              const totalItems = items.length;
              const catValue = items.reduce((s, m) => s + (m.currentStock * m.standardRate), 0);
              const lowCount = items.filter(m => m.currentStock <= m.minStock).length;
              return (
                <Card key={cat} className={`bg-gradient-to-br ${categoryCardColors[cat] || ''} hover:shadow-md transition-all border-0`}>
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-4">
                      <Badge className={categoryColors[cat]} variant="outline">{cat}</Badge>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">{totalItems} items</span>
                        {lowCount > 0 && <Badge variant="destructive" className="text-xs">{lowCount} low</Badge>}
                      </div>
                    </div>
                    <div className="text-2xl font-bold">{'\u20B9'}{(catValue / 1000).toFixed(0)}K</div>
                    <p className="text-xs text-muted-foreground mt-1">Total inventory value</p>
                    <Separator className="my-3" />
                    <div className="space-y-1.5">
                      {items.map(m => {
                        const isLow = m.currentStock <= m.minStock;
                        return (
                          <div key={m.id} className="flex items-center justify-between text-sm cursor-pointer hover:bg-white/50 dark:hover:bg-black/20 rounded px-1 py-0.5 transition-colors" onClick={() => handleRowClick(m)}>
                            <span className="truncate flex items-center gap-2">
                              {isLow && <AlertTriangle className="w-3 h-3 text-rose-500 shrink-0" />}
                              {m.name}
                            </span>
                            <span className="text-xs text-muted-foreground ml-2 shrink-0">{m.currentStock.toLocaleString()} {m.unit}</span>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
