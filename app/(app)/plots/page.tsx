'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { mockPlots, mockProjects } from '@/lib/mock-data';
import { PageLoader } from '@/components/ui/page-loader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { MapPin, Plus, Search, IndianRupee, Grid3x3 as Grid3X3, Eye, BookOpen, ArrowLeft, CreditCard as Edit, Trash2, Maximize2, Pencil, User, CircleCheck as CheckCircle2, ShoppingCart, Clock, Hammer } from 'lucide-react';

const Plot3DEditor = dynamic(() => import('@/components/plot-3d-editor').then((mod) => mod.Plot3DEditor), { ssr: false });
const Plot3DGrid = dynamic(() => import('@/components/plot-3d-grid').then((mod) => mod.Plot3DGrid), { ssr: false });

type ViewMode = 'list' | 'detail' | 'add' | 'edit';
type DisplayMode = 'map' | 'card';

interface Plot {
  id: string;
  project: string;
  projectId: string;
  number: string;
  area: number;
  rate: number;
  price: number;
  status: string;
  facing: string;
  dimensions: string;
  bookedBy: string;
  bookingDate: string;
}

const statusColors: Record<string, string> = {
  available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  sold: 'bg-blue-50 text-blue-700 border-blue-200',
  reserved: 'bg-amber-50 text-amber-700 border-amber-200',
  'under-construction': 'bg-orange-50 text-orange-700 border-orange-200',
};

const gridStatusColors: Record<string, string> = {
  available: 'bg-emerald-500',
  sold: 'bg-blue-500',
  reserved: 'bg-amber-500',
  'under-construction': 'bg-orange-500',
};

const gridStatusHoverColors: Record<string, string> = {
  available: 'hover:bg-emerald-600',
  sold: 'hover:bg-blue-600',
  reserved: 'hover:bg-amber-600',
  'under-construction': 'hover:bg-orange-600',
};

function formatCurrency(amount: number): string {
  if (amount >= 10000000) return `\u20B9${(amount / 10000000).toFixed(2)}Cr`;
  if (amount >= 100000) return `\u20B9${(amount / 100000).toFixed(1)}L`;
  return `\u20B9${amount.toLocaleString('en-IN')}`;
}

function generateBuyerId(name: string): string {
  const seed = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return `BUY-${String(seed % 1000).padStart(3, '0')}`;
}

export default function PlotsPage() {
  const [initialLoading, setInitialLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('card');

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [selectedPlot, setSelectedPlot] = useState<Plot | null>(null);
  const [plots, setPlots] = useState<Plot[]>(mockPlots as Plot[]);

  // Add form state
  const [formProject, setFormProject] = useState('');
  const [formNumber, setFormNumber] = useState('');
  const [formArea, setFormArea] = useState('');
  const [formRate, setFormRate] = useState('');
  const [formFacing, setFormFacing] = useState('');
  const [formDimensions, setFormDimensions] = useState('');
  const [mapEditorDimensions, setMapEditorDimensions] = useState('');

  const filtered = plots.filter((p) => {
    const matchSearch = p.number.toLowerCase().includes(search.toLowerCase()) || p.project.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    const matchProject = projectFilter === 'all' || p.project === projectFilter;
    return matchSearch && matchStatus && matchProject;
  });

  const uniqueProjects = Array.from(new Set(plots.map((p) => p.project)));
  const statusCounts = {
    available: plots.filter((p) => p.status === 'available').length,
    sold: plots.filter((p) => p.status === 'sold').length,
    reserved: plots.filter((p) => p.status === 'reserved').length,
    'under-construction': plots.filter((p) => p.status === 'under-construction').length,
  };

  const computedPrice = formArea && formRate ? Number(formArea) * Number(formRate) : 0;

  function handleGoToAdd() {
    setFormProject('');
    setFormNumber('');
    setFormArea('');
    setFormRate('');
    setFormFacing('');
    setFormDimensions('');
    setMapEditorDimensions('');
    setViewMode('add');
  }

  function handleGoToEdit(plot: Plot) {
    setSelectedPlot(plot);
    setFormProject(plot.projectId);
    setFormNumber(plot.number);
    setFormArea(String(plot.area));
    setFormRate(String(plot.rate));
    setFormFacing(plot.facing.toLowerCase());
    setFormDimensions(plot.dimensions);
    setMapEditorDimensions(plot.dimensions);
    setViewMode('edit');
  }

  function handleViewPlot(plot: Plot) {
    setSelectedPlot(plot);
    setViewMode('detail');
  }

  function handleAddPlot() {
    if (!formProject || !formNumber || !formArea || !formRate) return;
    const project = mockProjects.find((p) => p.id === formProject);
    const newPlot: Plot = {
      id: String(plots.length + 1),
      project: project?.name || '',
      projectId: formProject,
      number: formNumber,
      area: Number(formArea),
      rate: Number(formRate),
      price: Number(formArea) * Number(formRate),
      status: 'available',
      facing: formFacing ? formFacing.charAt(0).toUpperCase() + formFacing.slice(1) : '',
      dimensions: formDimensions || mapEditorDimensions,
      bookedBy: '',
      bookingDate: '',
    };
    setPlots([...plots, newPlot]);
    setViewMode('list');
  }

  function handleUpdatePlot() {
    if (!selectedPlot || !formProject || !formNumber || !formArea || !formRate) return;
    const project = mockProjects.find((p) => p.id === formProject);
    setPlots(plots.map((p) =>
      p.id === selectedPlot.id
        ? {
            ...p,
            project: project?.name || '',
            projectId: formProject,
            number: formNumber,
            area: Number(formArea),
            rate: Number(formRate),
            price: Number(formArea) * Number(formRate),
            facing: formFacing ? formFacing.charAt(0).toUpperCase() + formFacing.slice(1) : p.facing,
            dimensions: formDimensions || mapEditorDimensions,
          }
        : p
    ));
    setViewMode('list');
    setSelectedPlot(null);
  }

  function handleDeletePlot(id: string) {
    setPlots(plots.filter((p) => p.id !== id));
    setViewMode('list');
    setSelectedPlot(null);
  }

  function parseDimensions(dim: string): { width: number; height: number } | null {
    if (!dim) return null;
    const parts = dim.toLowerCase().split('x');
    if (parts.length !== 2) return null;
    const w = parseFloat(parts[0].trim());
    const h = parseFloat(parts[1].trim());
    if (isNaN(w) || isNaN(h) || w <= 0 || h <= 0) return null;
    return { width: w, height: h };
  }

  // ─── LIST VIEW ───────────────────────────────────────────
  if (viewMode === 'list') {
    return (
      <div className="space-y-6 max-w-full">
        {initialLoading && <PageLoader />}
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Plots</h1>
            <p className="text-muted-foreground">Manage plots across all projects</p>
          </div>
          <Button onClick={handleGoToAdd}>
            <Plus className="w-4 h-4 mr-2" />
            Add Plot
          </Button>
        </div>

        {/* Status Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(statusCounts).map(([status, count]) => {
            const statusConfig: Record<string, { icon: React.ReactNode; gradient: string; accent: string; progress: number; sparkData: number[] }> = {
              available: {
                icon: <CheckCircle2 className="w-7 h-7" />,
                gradient: 'from-emerald-500/20 via-emerald-600/10 to-emerald-500/5',
                accent: '#10b981',
                progress: plots.length > 0 ? (count / plots.length) * 100 : 0,
                sparkData: [0.3, 0.5, 0.4, 0.7, 0.6, 0.8, count / Math.max(plots.length, 1)],
              },
              sold: {
                icon: <ShoppingCart className="w-7 h-7" />,
                gradient: 'from-blue-500/20 via-blue-600/10 to-blue-500/5',
                accent: '#3b82f6',
                progress: plots.length > 0 ? (count / plots.length) * 100 : 0,
                sparkData: [0.2, 0.4, 0.3, 0.5, 0.7, 0.6, count / Math.max(plots.length, 1)],
              },
              reserved: {
                icon: <Clock className="w-7 h-7" />,
                gradient: 'from-amber-500/20 via-amber-600/10 to-amber-500/5',
                accent: '#f59e0b',
                progress: plots.length > 0 ? (count / plots.length) * 100 : 0,
                sparkData: [0.1, 0.3, 0.5, 0.4, 0.6, 0.5, count / Math.max(plots.length, 1)],
              },
              'under-construction': {
                icon: <Hammer className="w-7 h-7" />,
                gradient: 'from-orange-500/20 via-orange-600/10 to-orange-500/5',
                accent: '#f97316',
                progress: plots.length > 0 ? (count / plots.length) * 100 : 0,
                sparkData: [0.4, 0.3, 0.5, 0.6, 0.4, 0.7, count / Math.max(plots.length, 1)],
              },
            };
            const config = statusConfig[status];
            const colorClass = status === 'available' ? 'text-emerald-500' : status === 'sold' ? 'text-blue-500' : status === 'reserved' ? 'text-amber-500' : 'text-orange-500';
            const sparkPoints = config.sparkData.map((v, i) => {
              const x = (i / (config.sparkData.length - 1)) * 60;
              const y = 24 - v * 24;
              return `${x},${y}`;
            }).join(' ');

            return (
              <Card
                key={status}
                className="border-l-[6px] relative overflow-hidden"
                style={{ borderLeftColor: config.accent }}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${config.gradient}`} />
                <CardContent className="relative p-5">
                  <div className="flex items-center gap-4">
                    <div className={`${colorClass} opacity-80`}>
                      {config.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-3xl font-bold tracking-tight animate-count-up" key={count}>
                        {count}
                      </p>
                      <p className="text-sm text-muted-foreground capitalize">{status.replace('-', ' ')}</p>
                    </div>
                    <svg width="64" height="28" viewBox="0 0 64 28" className="opacity-50 shrink-0">
                      <polyline
                        points={sparkPoints}
                        fill="none"
                        stroke={config.accent}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <div className="mt-3 h-1.5 w-full bg-muted/50 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-1000 ease-out"
                      style={{ width: `${config.progress}%`, backgroundColor: config.accent, opacity: 0.7 }}
                    />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Filters & View Toggle */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search plots..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Select value={projectFilter} onValueChange={setProjectFilter}>
            <SelectTrigger className="w-[200px]"><SelectValue placeholder="Project" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Projects</SelectItem>
              {uniqueProjects.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[160px]"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="sold">Sold</SelectItem>
              <SelectItem value="reserved">Reserved</SelectItem>
              <SelectItem value="under-construction">Under Construction</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center border rounded-lg">
            <Button variant={displayMode === 'map' ? 'secondary' : 'ghost'} size="icon" className="rounded-r-none" onClick={() => setDisplayMode('map')}>
              <Grid3X3 className="w-4 h-4" />
            </Button>
            <Button variant={displayMode === 'card' ? 'secondary' : 'ghost'} size="icon" className="rounded-l-none" onClick={() => setDisplayMode('card')}>
              <MapPin className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* MAP / GRID VIEW */}
        {displayMode === 'map' && (
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">3D Plot Map View</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <MapPin className="w-10 h-10 mb-3 opacity-40" />
                  <p className="text-sm">No plots found matching your filters.</p>
                </div>
              ) : (
                <Plot3DGrid
                  plots={filtered.map(p => ({ id: p.id, number: p.number, status: p.status, price: p.price, area: p.area }))}
                  onSelectPlot={(id) => {
                    const plot = plots.find(p => p.id === id);
                    if (plot) handleViewPlot(plot);
                  }}
                />
              )}
            </CardContent>
          </Card>
        )}

        {/* CARD VIEW */}
        {displayMode === 'card' && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((plot) => (
              <Card key={plot.id} className="hover:shadow-md transition-shadow group">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-lg">{plot.number}</h3>
                      <p className="text-xs text-muted-foreground"><Link href={`/projects/${plot.projectId}`} className="hover:text-primary hover:underline">{plot.project}</Link></p>
                    </div>
                    <Badge className={statusColors[plot.status]} variant="outline">{plot.status.replace('-', ' ')}</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">Area</p>
                      <p className="font-medium">{plot.area.toLocaleString('en-IN')} sq ft</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Dimensions</p>
                      <p className="font-medium">{plot.dimensions}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Facing</p>
                      <p className="font-medium">{plot.facing}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Rate</p>
                      <p className="font-medium flex items-center gap-1"><IndianRupee className="w-3 h-3" />{plot.rate.toLocaleString('en-IN')}/sq ft</p>
                    </div>
                  </div>
                  <Separator className="my-3" />
                  <div className="mb-3">
                    <p className="text-xs text-muted-foreground">Total Price</p>
                    <p className="text-lg font-bold">{formatCurrency(plot.price)}</p>
                  </div>
                  {plot.bookedBy && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                      <User className="w-3.5 h-3.5" />
                      <span>Booked by: <Link href={`/buyers/${generateBuyerId(plot.bookedBy)}`} className="font-medium text-foreground hover:text-primary hover:underline">{plot.bookedBy}</Link></span>
                    </div>
                  )}
                  <div className="pt-3 border-t flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleViewPlot(plot)}
                    >
                      <Eye className="w-3.5 h-3.5 mr-1" />
                      View
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleGoToEdit(plot)}
                    >
                      <Pencil className="w-3.5 h-3.5 mr-1" />
                      Edit
                    </Button>
                    {plot.status === 'available' && (
                      <Button
                        size="sm"
                        onClick={() => handleViewPlot(plot)}
                      >
                        <BookOpen className="w-3.5 h-3.5 mr-1" />Book
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ─── ADD VIEW ────────────────────────────────────────────
  if (viewMode === 'add') {
    const parsedDims = parseDimensions(formDimensions);
    const editorWidth = parsedDims ? parsedDims.width : 0;
    const editorDepth = parsedDims ? parsedDims.height : 0;

    return (
      <div className="space-y-6 max-w-full">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => setViewMode('list')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Add New Plot</h1>
            <p className="text-muted-foreground">Create a new plot entry</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Plot Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>Project</Label>
              <Select value={formProject} onValueChange={setFormProject}>
                <SelectTrigger><SelectValue placeholder="Select project" /></SelectTrigger>
                <SelectContent>
                  {mockProjects.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Plot Number</Label>
                <Input placeholder="e.g. A-01" value={formNumber} onChange={(e) => setFormNumber(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Area (sq ft)</Label>
                <Input type="number" placeholder="0" value={formArea} onChange={(e) => setFormArea(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Rate per sq ft</Label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input type="number" placeholder="0" className="pl-9" value={formRate} onChange={(e) => setFormRate(e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Facing</Label>
                <Select value={formFacing} onValueChange={setFormFacing}>
                  <SelectTrigger><SelectValue placeholder="Select facing" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="east">East</SelectItem>
                    <SelectItem value="west">West</SelectItem>
                    <SelectItem value="north">North</SelectItem>
                    <SelectItem value="south">South</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Dimensions</Label>
              <Input placeholder="e.g. 40x30" value={formDimensions} onChange={(e) => { setFormDimensions(e.target.value); setMapEditorDimensions(e.target.value); }} />
              <p className="text-xs text-muted-foreground">Enter as width x height (e.g. 40x30)</p>
            </div>

            {/* Auto-calculated price */}
            {computedPrice > 0 && (
              <div className="bg-muted/50 rounded-lg p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Auto-calculated Total Price</p>
                  <p className="text-sm text-muted-foreground">{Number(formArea).toLocaleString('en-IN')} sq ft x {Number(formRate).toLocaleString('en-IN')}/sq ft</p>
                </div>
                <p className="text-2xl font-bold">{formatCurrency(computedPrice)}</p>
              </div>
            )}

            <Separator />

            {/* 3D Plot Editor */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Maximize2 className="w-4 h-4 text-muted-foreground" />
                <Label className="text-base font-semibold">3D Plot Editor</Label>
              </div>
              <p className="text-sm text-muted-foreground">Interactive 3D preview of the plot. Drag to rotate, scroll to zoom, right-click to pan.</p>
              <Plot3DEditor
                width={editorWidth}
                depth={editorDepth}
                plotNumber={formNumber}
                facing={formFacing}
                price={computedPrice}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-end gap-3">
          <Button variant="outline" onClick={() => setViewMode('list')}>Cancel</Button>
          <Button onClick={handleAddPlot} disabled={!formProject || !formNumber || !formArea || !formRate}>
            <Plus className="w-4 h-4 mr-2" />
            Add Plot
          </Button>
        </div>
      </div>
    );
  }

  // ─── EDIT VIEW ──────────────────────────────────────────
  if (viewMode === 'edit' && selectedPlot) {
    const parsedDims = parseDimensions(formDimensions);
    const editorWidth = parsedDims ? parsedDims.width : 0;
    const editorDepth = parsedDims ? parsedDims.height : 0;

    return (
      <div className="space-y-6 max-w-full">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => { setViewMode('detail'); }}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Edit Plot {selectedPlot.number}</h1>
            <p className="text-muted-foreground">Update plot information</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Plot Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>Project</Label>
              <Select value={formProject} onValueChange={setFormProject}>
                <SelectTrigger><SelectValue placeholder="Select project" /></SelectTrigger>
                <SelectContent>
                  {mockProjects.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Plot Number</Label>
                <Input placeholder="e.g. A-01" value={formNumber} onChange={(e) => setFormNumber(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Area (sq ft)</Label>
                <Input type="number" placeholder="0" value={formArea} onChange={(e) => setFormArea(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Rate per sq ft</Label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input type="number" placeholder="0" className="pl-9" value={formRate} onChange={(e) => setFormRate(e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Facing</Label>
                <Select value={formFacing} onValueChange={setFormFacing}>
                  <SelectTrigger><SelectValue placeholder="Select facing" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="east">East</SelectItem>
                    <SelectItem value="west">West</SelectItem>
                    <SelectItem value="north">North</SelectItem>
                    <SelectItem value="south">South</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Dimensions</Label>
              <Input placeholder="e.g. 40x30" value={formDimensions} onChange={(e) => { setFormDimensions(e.target.value); setMapEditorDimensions(e.target.value); }} />
              <p className="text-xs text-muted-foreground">Enter as width x height (e.g. 40x30)</p>
            </div>

            {/* Auto-calculated price */}
            {computedPrice > 0 && (
              <div className="bg-muted/50 rounded-lg p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Auto-calculated Total Price</p>
                  <p className="text-sm text-muted-foreground">{Number(formArea).toLocaleString('en-IN')} sq ft x {Number(formRate).toLocaleString('en-IN')}/sq ft</p>
                </div>
                <p className="text-2xl font-bold">{formatCurrency(computedPrice)}</p>
              </div>
            )}

            <Separator />

            {/* 3D Plot Editor */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Maximize2 className="w-4 h-4 text-muted-foreground" />
                <Label className="text-base font-semibold">3D Plot Editor</Label>
              </div>
              <p className="text-sm text-muted-foreground">Interactive 3D preview of the plot. Drag to rotate, scroll to zoom, right-click to pan.</p>
              <Plot3DEditor
                width={editorWidth}
                depth={editorDepth}
                plotNumber={formNumber}
                facing={formFacing}
                price={computedPrice}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-between">
          <Button variant="destructive" onClick={() => handleDeletePlot(selectedPlot.id)}>
            <Trash2 className="w-4 h-4 mr-2" />
            Delete Plot
          </Button>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => { setViewMode('detail'); }}>Cancel</Button>
            <Button onClick={handleUpdatePlot} disabled={!formProject || !formNumber || !formArea || !formRate}>
              <Edit className="w-4 h-4 mr-2" />
              Update Plot
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ─── DETAIL VIEW ────────────────────────────────────────
  if (viewMode === 'detail' && selectedPlot) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => setViewMode('list')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">Plot {selectedPlot.number}</h1>
              <Badge className={statusColors[selectedPlot.status]} variant="outline">{selectedPlot.status.replace('-', ' ')}</Badge>
            </div>
            <p className="text-muted-foreground"><Link href={`/projects/${selectedPlot.projectId}`} className="hover:text-primary hover:underline">{selectedPlot.project}</Link></p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => handleGoToEdit(selectedPlot)}>
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </Button>
            {selectedPlot.status === 'available' && (
              <Button>
                <BookOpen className="w-4 h-4 mr-2" />
                Book
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground mb-1">Total Price</p>
              <p className="text-2xl font-bold">{formatCurrency(selectedPlot.price)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground mb-1">Area</p>
              <p className="text-2xl font-bold">{selectedPlot.area.toLocaleString('en-IN')} <span className="text-sm font-normal text-muted-foreground">sq ft</span></p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground mb-1">Rate per sq ft</p>
              <p className="text-2xl font-bold flex items-center gap-1"><IndianRupee className="w-5 h-5" />{selectedPlot.rate.toLocaleString('en-IN')}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Plot Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground">Plot Number</span>
                <span className="text-sm font-medium">{selectedPlot.number}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground">Project</span>
                <span className="text-sm font-medium"><Link href={`/projects/${selectedPlot.projectId}`} className="hover:text-primary hover:underline">{selectedPlot.project}</Link></span>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground">Area</span>
                <span className="text-sm font-medium">{selectedPlot.area.toLocaleString('en-IN')} sq ft</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground">Rate per sq ft</span>
                <span className="text-sm font-medium flex items-center gap-1"><IndianRupee className="w-3 h-3" />{selectedPlot.rate.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground">Total Price</span>
                <span className="text-sm font-bold">{formatCurrency(selectedPlot.price)}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground">Facing</span>
                <span className="text-sm font-medium">{selectedPlot.facing}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground">Dimensions</span>
                <span className="text-sm font-medium">{selectedPlot.dimensions}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground">Status</span>
                <Badge className={statusColors[selectedPlot.status]} variant="outline">{selectedPlot.status.replace('-', ' ')}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 3D Plot Model */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2"><Maximize2 className="w-4 h-4" /> 3D Plot Model</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedPlot.dimensions && parseDimensions(selectedPlot.dimensions) ? (
              (() => {
                const dims = parseDimensions(selectedPlot.dimensions)!;
                return (
                  <Plot3DEditor
                    width={dims.width}
                    depth={dims.height}
                    plotNumber={selectedPlot.number}
                    facing={selectedPlot.facing.toLowerCase()}
                    price={selectedPlot.price}
                  />
                );
              })()
            ) : (
              <div className="border rounded-lg p-6 bg-muted/30 min-h-[240px] flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <Maximize2 className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No dimensions available for this plot</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Booking / Customer Details */}
        {(selectedPlot.status === 'sold' || selectedPlot.status === 'reserved') && selectedPlot.bookedBy && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                Booking Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-sm text-muted-foreground">Booked By</span>
                  <span className="text-sm font-medium"><Link href={`/buyers/${generateBuyerId(selectedPlot.bookedBy)}`} className="hover:text-primary hover:underline">{selectedPlot.bookedBy}</Link></span>
                </div>
                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-sm text-muted-foreground">Booking Date</span>
                  <span className="text-sm font-medium">{selectedPlot.bookingDate || 'N/A'}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-sm text-muted-foreground">Total Amount</span>
                  <span className="text-sm font-bold">{formatCurrency(selectedPlot.price)}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <Badge className={statusColors[selectedPlot.status]} variant="outline">{selectedPlot.status.replace('-', ' ')}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // Fallback
  return null;
}
