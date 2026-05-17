'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { mockProjects } from '@/lib/mock-data';
import { PageLoader } from '@/components/ui/page-loader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Building2, Plus, Search, MapPin, Calendar, IndianRupee, ArrowLeft, CreditCard as Edit, Trash2, Eye, Pencil, LayoutGrid, List } from 'lucide-react';

type ViewMode = 'list' | 'detail' | 'add' | 'edit';

const statusColors: Record<string, string> = {
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800',
  completed: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-800',
  'on-hold': 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-800',
};

function getProgressColor(progress: number) {
  if (progress > 80) return 'hsl(142, 64%, 36%)';
  if (progress > 50) return 'hsl(210, 72%, 36%)';
  return 'hsl(38, 92%, 50%)';
}

function formatCurrency(amount: number) {
  return `\u20B9${(amount / 10000000).toFixed(1)} Cr`;
}

export default function ProjectsPage() {
  const [initialLoading, setInitialLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('list');

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [displayMode, setDisplayMode] = useState<'card' | 'table'>('card');

  // Form state for add/edit
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    location: '',
    startDate: '',
    endDate: '',
    budget: '',
    totalPlots: '',
    description: '',
  });

  const filtered = mockProjects.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.code.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const selectedProject = mockProjects.find((p) => p.id === selectedProjectId);

  function handleViewDetail(id: string) {
    setSelectedProjectId(id);
    setViewMode('detail');
  }

  function handleNewProject() {
    setFormData({ name: '', code: '', location: '', startDate: '', endDate: '', budget: '', totalPlots: '', description: '' });
    setViewMode('add');
  }

  function handleEditProject() {
    if (!selectedProject) return;
    setFormData({
      name: selectedProject.name,
      code: selectedProject.code,
      location: selectedProject.location,
      startDate: selectedProject.startDate,
      endDate: selectedProject.endDate,
      budget: String(selectedProject.budget),
      totalPlots: String(selectedProject.totalPlots),
      description: selectedProject.description || '',
    });
    setViewMode('edit');
  }

  function handleBackToList() {
    setViewMode('list');
    setSelectedProjectId(null);
  }

  function handleFormChange(field: string, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmitForm() {
    // In a real app, this would save to the backend
    handleBackToList();
  }

  // ─── List View ──────────────────────────────────────────────────────────────
  if (viewMode === 'list') {
    return (
      <div className="space-y-6 animate-fade-in max-w-full">
        {initialLoading && <PageLoader />}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Projects</h1>
            <p className="text-muted-foreground">Manage your construction projects and developments</p>
          </div>
          <Button onClick={handleNewProject}>
            <Plus className="w-4 h-4 mr-2" />
            New Project
          </Button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search projects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="on-hold">On Hold</SelectItem>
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

        {/* Card View / Table View */}
        {displayMode === 'card' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((project) => (
            <Card
              key={project.id}
              className="hover:shadow-md transition-shadow group"
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-lg"><Link href={`/projects/${project.id}`} className="hover:text-primary hover:underline">{project.name}</Link></h3>
                    <Badge className="mt-1 bg-muted text-muted-foreground" variant="secondary">
                      {project.code}
                    </Badge>
                  </div>
                  <Badge className={statusColors[project.status]} variant="outline">
                    {project.status}
                  </Badge>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{project.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <IndianRupee className="w-3.5 h-3.5" />
                    <span className="font-medium">{formatCurrency(project.budget)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{project.startDate} to {project.endDate}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">{project.progress}%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${project.progress}%`,
                        backgroundColor: getProgressColor(project.progress),
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                    <span>{project.plotsSold}/{project.totalPlots} plots sold</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleViewDetail(project.id)}
                  >
                    <Eye className="w-3.5 h-3.5 mr-1" />
                    View
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setSelectedProjectId(project.id);
                      setFormData({
                        name: project.name,
                        code: project.code,
                        location: project.location,
                        startDate: project.startDate,
                        endDate: project.endDate,
                        budget: String(project.budget),
                        totalPlots: String(project.totalPlots),
                        description: project.description || '',
                      });
                      setViewMode('edit');
                    }}
                  >
                    <Pencil className="w-3.5 h-3.5 mr-1" />
                    Edit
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
                    <TableHead className="text-xs font-medium">Name</TableHead>
                    <TableHead className="text-xs font-medium">Code</TableHead>
                    <TableHead className="text-xs font-medium">Location</TableHead>
                    <TableHead className="text-xs font-medium">Status</TableHead>
                    <TableHead className="text-xs font-medium text-right">Budget</TableHead>
                    <TableHead className="text-xs font-medium text-right">Progress</TableHead>
                    <TableHead className="text-xs font-medium text-right">Plots Sold</TableHead>
                    <TableHead className="text-xs font-medium w-28">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((project) => (
                    <TableRow key={project.id}>
                      <TableCell className="font-medium text-sm"><Link href={`/projects/${project.id}`} className="hover:text-primary hover:underline">{project.name}</Link></TableCell>
                      <TableCell className="text-sm font-mono">{project.code}</TableCell>
                      <TableCell className="text-sm">{project.location}</TableCell>
                      <TableCell><Badge className={statusColors[project.status]} variant="outline">{project.status}</Badge></TableCell>
                      <TableCell className="text-sm text-right">{formatCurrency(project.budget)}</TableCell>
                      <TableCell className="text-sm text-right">{project.progress}%</TableCell>
                      <TableCell className="text-sm text-right">{project.plotsSold}/{project.totalPlots}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleViewDetail(project.id)}><Eye className="w-3.5 h-3.5" /></Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setSelectedProjectId(project.id); setFormData({ name: project.name, code: project.code, location: project.location, startDate: project.startDate, endDate: project.endDate, budget: String(project.budget), totalPlots: String(project.totalPlots), description: project.description || '' }); setViewMode('edit'); }}><Pencil className="w-3.5 h-3.5" /></Button>
                        </div>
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
  }

  // ─── Add / Edit Form View ──────────────────────────────────────────────────
  if (viewMode === 'add' || viewMode === 'edit') {
    const isEdit = viewMode === 'edit';
    return (
      <div className="space-y-6 animate-fade-in">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={handleBackToList}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {isEdit ? 'Edit Project' : 'Create New Project'}
            </h1>
            <p className="text-muted-foreground">
              {isEdit ? 'Update project details below' : 'Fill in the details to create a new project'}
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{isEdit ? 'Project Details' : 'Project Information'}</CardTitle>
            <CardDescription>
              {isEdit ? 'Modify the fields you want to update' : 'Enter all required project information'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="project-name">Project Name</Label>
                  <Input
                    id="project-name"
                    placeholder="Enter project name"
                    value={formData.name}
                    onChange={(e) => handleFormChange('name', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="project-code">Project Code</Label>
                  <Input
                    id="project-code"
                    placeholder="e.g. SRT"
                    value={formData.code}
                    onChange={(e) => handleFormChange('code', e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="project-location">Location</Label>
                <Input
                  id="project-location"
                  placeholder="Enter project location"
                  value={formData.location}
                  onChange={(e) => handleFormChange('location', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="start-date">Start Date</Label>
                  <Input
                    id="start-date"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => handleFormChange('startDate', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end-date">End Date</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => handleFormChange('endDate', e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="project-budget">Budget</Label>
                  <Input
                    id="project-budget"
                    type="number"
                    placeholder="0"
                    value={formData.budget}
                    onChange={(e) => handleFormChange('budget', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="total-plots">Total Plots</Label>
                  <Input
                    id="total-plots"
                    type="number"
                    placeholder="0"
                    value={formData.totalPlots}
                    onChange={(e) => handleFormChange('totalPlots', e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="project-description">Description</Label>
                <Textarea
                  id="project-description"
                  placeholder="Project description..."
                  rows={4}
                  value={formData.description}
                  onChange={(e) => handleFormChange('description', e.target.value)}
                />
              </div>

              <Separator />

              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={handleBackToList}>
                  Cancel
                </Button>
                <Button onClick={handleSubmitForm}>
                  {isEdit ? 'Save Changes' : 'Create Project'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ─── Detail View ───────────────────────────────────────────────────────────
  if (viewMode === 'detail' && selectedProject) {
    const project = selectedProject;
    return (
      <div className="space-y-6 animate-fade-in">
        {initialLoading && <PageLoader />}
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={handleBackToList}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold tracking-tight">{project.name}</h1>
                <Badge className={statusColors[project.status]} variant="outline">
                  {project.status}
                </Badge>
              </div>
              <p className="text-muted-foreground">{project.code} &middot; {project.location}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleEditProject}>
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </Button>
            <Button variant="destructive">
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </Button>
          </div>
        </div>

        {/* Progress Overview */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium">Overall Progress</span>
              <span className="text-2xl font-bold">{project.progress}%</span>
            </div>
            <div className="h-3 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${project.progress}%`,
                  backgroundColor: getProgressColor(project.progress),
                }}
              />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-xs text-muted-foreground mb-1">Plots Sold</p>
                <p className="text-lg font-semibold">{project.plotsSold}/{project.totalPlots}</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-xs text-muted-foreground mb-1">Budget</p>
                <p className="text-lg font-semibold">{formatCurrency(project.budget)}</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-xs text-muted-foreground mb-1">Start Date</p>
                <p className="text-lg font-semibold">{project.startDate}</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-xs text-muted-foreground mb-1">End Date</p>
                <p className="text-lg font-semibold">{project.endDate}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="plots">Plots</TabsTrigger>
            <TabsTrigger value="expenses">Expenses</TabsTrigger>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Project Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Building2 className="w-4 h-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Project Name</p>
                      <p className="font-medium">{project.name}</p>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Location</p>
                      <p className="font-medium">{project.location}</p>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex items-start gap-3">
                    <Calendar className="w-4 h-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Duration</p>
                      <p className="font-medium">{project.startDate} to {project.endDate}</p>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex items-start gap-3">
                    <IndianRupee className="w-4 h-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Budget</p>
                      <p className="font-medium">{formatCurrency(project.budget)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {project.description || 'No description provided for this project.'}
                  </p>
                  <Separator className="my-4" />
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Total Plots</span>
                      <span className="font-medium">{project.totalPlots}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Plots Sold</span>
                      <span className="font-medium">{project.plotsSold}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Available Plots</span>
                      <span className="font-medium">{project.totalPlots - project.plotsSold}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Status</span>
                      <Badge className={statusColors[project.status]} variant="outline">
                        {project.status}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Plots Tab */}
          <TabsContent value="plots">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Plot Summary</CardTitle>
                <CardDescription>Overview of plot inventory and sales status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 mb-1">Sold</p>
                    <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">{project.plotsSold}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
                    <p className="text-xs text-blue-700 dark:text-blue-400 mb-1">Available</p>
                    <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">{project.totalPlots - project.plotsSold}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted border">
                    <p className="text-xs text-muted-foreground mb-1">Total</p>
                    <p className="text-2xl font-bold">{project.totalPlots}</p>
                  </div>
                </div>
                <div className="h-4 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                    style={{ width: `${(project.plotsSold / project.totalPlots) * 100}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {((project.plotsSold / project.totalPlots) * 100).toFixed(1)}% of plots sold
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Expenses Tab */}
          <TabsContent value="expenses">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Project Expenses</CardTitle>
                <CardDescription>Financial breakdown and expense tracking</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="p-4 rounded-lg bg-muted/50 border">
                    <p className="text-xs text-muted-foreground mb-1">Total Budget</p>
                    <p className="text-xl font-bold">{formatCurrency(project.budget)}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50 border">
                    <p className="text-xs text-muted-foreground mb-1">Budget Utilization</p>
                    <p className="text-xl font-bold">{project.progress}%</p>
                  </div>
                </div>
                <div className="h-4 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${project.progress}%`,
                      backgroundColor: getProgressColor(project.progress),
                    }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Estimated utilization based on project progress
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Timeline Tab */}
          <TabsContent value="timeline">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Project Timeline</CardTitle>
                <CardDescription>Key milestones and schedule</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-0">
                  <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 rounded-full bg-emerald-500" />
                      <div className="w-0.5 h-full bg-border" />
                    </div>
                    <div className="pb-6">
                      <p className="text-sm font-medium">Project Started</p>
                      <p className="text-xs text-muted-foreground">{project.startDate}</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: getProgressColor(project.progress) }}
                      />
                      <div className="w-0.5 h-full bg-border" />
                    </div>
                    <div className="pb-6">
                      <p className="text-sm font-medium">Current Progress</p>
                      <p className="text-xs text-muted-foreground">{project.progress}% completed</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 rounded-full bg-muted-foreground/30" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Projected Completion</p>
                      <p className="text-xs text-muted-foreground">{project.endDate}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  return null;
}
