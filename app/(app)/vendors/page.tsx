'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { mockVendors } from '@/lib/mock-data';
import { PageLoader } from '@/components/ui/page-loader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { Coffee, Plus, Search, Phone, Mail, MapPin, Star, IndianRupee, FileText, ArrowLeft, CreditCard as Edit, Trash2, Eye, Download, Printer, LayoutGrid, List } from 'lucide-react';

type Vendor = (typeof mockVendors)[number];

interface VendorForm {
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  gstNumber: string;
  panNumber: string;
  category: string;
  bankName: string;
  bankAccount: string;
  rating: number;
  isActive: boolean;
}

const emptyForm: VendorForm = {
  name: '',
  contactPerson: '',
  phone: '',
  email: '',
  address: '',
  gstNumber: '',
  panNumber: '',
  category: '',
  bankName: '',
  bankAccount: '',
  rating: 0,
  isActive: true,
};

const mockOrderHistory = [
  { id: 'PO-0156', date: '2025-05-14', amount: 245000, status: 'approved', description: 'Cement supply for Phase 3' },
  { id: 'PO-0148', date: '2025-04-22', amount: 180000, status: 'delivered', description: 'Bulk cement order' },
  { id: 'PO-0139', date: '2025-04-05', amount: 320000, status: 'delivered', description: 'Monthly supply' },
  { id: 'PO-0125', date: '2025-03-18', amount: 275000, status: 'delivered', description: 'Emergency supply' },
  { id: 'PO-0110', date: '2025-02-28', amount: 410000, status: 'delivered', description: 'Phase 2 completion' },
];

export default function VendorsPage() {
  const [initialLoading, setInitialLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'detail' | 'add' | 'edit'>('list');
  const [vendors, setVendors] = useState<Vendor[]>(mockVendors as Vendor[]);

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [form, setForm] = useState<VendorForm>(emptyForm);
  const [displayMode, setDisplayMode] = useState<'card' | 'table'>('card');

  const filtered = vendors.filter((v) => {
    const matchSearch =
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.contactPerson.toLowerCase().includes(search.toLowerCase());
    const matchCategory = categoryFilter === 'all' || v.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  const uniqueCategories = Array.from(new Set(vendors.map((v) => v.category)));

  const handleView = (vendor: Vendor) => {
    setSelectedVendor(vendor);
    setViewMode('detail');
  };

  const handleEdit = (vendor: Vendor) => {
    setSelectedVendor(vendor);
    setForm({
      name: vendor.name,
      contactPerson: vendor.contactPerson,
      phone: vendor.phone,
      email: vendor.email,
      address: vendor.address,
      gstNumber: vendor.gstNumber,
      panNumber: vendor.panNumber || '',
      category: vendor.category,
      bankName: vendor.bankName || '',
      bankAccount: vendor.bankAccount || '',
      rating: vendor.rating,
      isActive: vendor.isActive,
    });
    setViewMode('edit');
  };

  const handleAdd = () => {
    setForm(emptyForm);
    setViewMode('add');
  };

  const handleSave = () => {
    if (viewMode === 'add') {
      const newVendor: Vendor = {
        id: String(vendors.length + 1),
        ...form,
        totalOrders: 0,
        totalValue: 0,
      } as Vendor;
      setVendors([...vendors, newVendor]);
    } else if (viewMode === 'edit' && selectedVendor) {
      setVendors(
        vendors.map((v) =>
          v.id === selectedVendor.id ? { ...v, ...form } : v
        )
      );
    }
    setViewMode('list');
    setSelectedVendor(null);
    setForm(emptyForm);
  };

  const handleDelete = (vendor: Vendor) => {
    setVendors(vendors.filter((v) => v.id !== vendor.id));
    setViewMode('list');
    setSelectedVendor(null);
  };

  const handleBack = () => {
    setViewMode('list');
    setSelectedVendor(null);
    setForm(emptyForm);
  };

  // LIST VIEW
  if (viewMode === 'list') {
    return (
      <div className="max-w-full space-y-6 animate-fade-in">
        {initialLoading && <PageLoader />}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Vendors & Suppliers</h1>
            <p className="text-muted-foreground">
              Manage vendor directory and supplier relationships
            </p>
          </div>
          <Button onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-2" />
            Add Vendor
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search vendors..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {uniqueCategories.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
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

        {displayMode === 'card' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((vendor) => (
            <Card
              key={vendor.id}
              className="hover:shadow-md transition-shadow"
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-base"><Link href={`/vendors/${vendor.id}`} className="hover:text-primary hover:underline">{vendor.name}</Link></h3>
                    <p className="text-xs text-muted-foreground">
                      {vendor.contactPerson}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {vendor.category}
                  </Badge>
                </div>

                <div className="space-y-2 text-sm mb-3">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{vendor.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="w-3.5 h-3.5" />
                    <span className="truncate">{vendor.email}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < vendor.rating
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-muted-foreground/30'
                      }`}
                    />
                  ))}
                  <span className="text-xs text-muted-foreground ml-1">
                    ({vendor.rating}/5)
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-3 border-t text-center">
                  <div>
                    <p className="text-lg font-bold">{vendor.totalOrders}</p>
                    <p className="text-[10px] text-muted-foreground">Total Orders</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold">
                      {'\u20B9'}
                      {(vendor.totalValue * 0.15 / 100000).toFixed(1)}L
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      Balance
                    </p>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleView(vendor)}
                  >
                    <Eye className="w-3.5 h-3.5 mr-1" />
                    View
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleEdit(vendor)}
                  >
                    <Edit className="w-3.5 h-3.5 mr-1" />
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
                    <TableHead className="text-xs font-medium">Category</TableHead>
                    <TableHead className="text-xs font-medium">Contact</TableHead>
                    <TableHead className="text-xs font-medium">Phone</TableHead>
                    <TableHead className="text-xs font-medium">Email</TableHead>
                    <TableHead className="text-xs font-medium text-right">Orders</TableHead>
                    <TableHead className="text-xs font-medium text-right">Balance</TableHead>
                    <TableHead className="text-xs font-medium w-24">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((vendor) => (
                    <TableRow key={vendor.id} className="cursor-pointer hover:bg-muted/30">
                      <TableCell className="font-medium text-sm"><Link href={`/vendors/${vendor.id}`} className="hover:text-primary hover:underline">{vendor.name}</Link></TableCell>
                      <TableCell><Badge variant="outline" className="text-xs">{vendor.category}</Badge></TableCell>
                      <TableCell className="text-sm">{vendor.contactPerson}</TableCell>
                      <TableCell className="text-sm">{vendor.phone}</TableCell>
                      <TableCell className="text-sm truncate max-w-[200px]">{vendor.email}</TableCell>
                      <TableCell className="text-sm text-right">{vendor.totalOrders}</TableCell>
                      <TableCell className="text-sm text-right font-medium">{'\u20B9'}{(vendor.totalValue * 0.15 / 100000).toFixed(1)}L</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(vendor)}><Eye className="w-3.5 h-3.5" /></Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(vendor)}><Edit className="w-3.5 h-3.5" /></Button>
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

  // DETAIL VIEW
  if (viewMode === 'detail' && selectedVendor) {
    return (
      <div className="space-y-6 animate-fade-in">
        {initialLoading && <PageLoader />}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={handleBack}>
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold tracking-tight">
              {selectedVendor.name}
            </h1>
            <p className="text-muted-foreground">Vendor Details</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => handleEdit(selectedVendor)}
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </Button>
            <Button
              variant="outline"
              className="text-destructive hover:text-destructive"
              onClick={() => handleDelete(selectedVendor)}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Vendor Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">
                      Company Name
                    </Label>
                    <p className="font-medium">{selectedVendor.name}</p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">
                      Contact Person
                    </Label>
                    <p className="font-medium">
                      {selectedVendor.contactPerson}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground flex items-center gap-1">
                      <Phone className="w-3 h-3" /> Phone
                    </Label>
                    <p className="font-medium">{selectedVendor.phone}</p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground flex items-center gap-1">
                      <Mail className="w-3 h-3" /> Email
                    </Label>
                    <p className="font-medium">{selectedVendor.email}</p>
                  </div>
                  <div className="space-y-1 col-span-2">
                    <Label className="text-xs text-muted-foreground flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> Address
                    </Label>
                    <p className="font-medium">{selectedVendor.address}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <IndianRupee className="w-4 h-4" />
                  Tax & Banking Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">
                      GST Number
                    </Label>
                    <p className="font-mono font-medium">
                      {selectedVendor.gstNumber}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">
                      PAN Number
                    </Label>
                    <p className="font-mono font-medium">
                      {selectedVendor.panNumber || 'N/A'}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">
                      Bank Name
                    </Label>
                    <p className="font-medium">
                      {selectedVendor.bankName || 'N/A'}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">
                      Bank Account
                    </Label>
                    <p className="font-mono font-medium">
                      {selectedVendor.bankAccount || 'N/A'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Order History</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>PO Number</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockOrderHistory.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono text-sm">
                          {order.id}
                        </TableCell>
                        <TableCell className="text-sm">
                          {order.date}
                        </TableCell>
                        <TableCell className="text-sm">
                          {order.description}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              order.status === 'delivered'
                                ? 'default'
                                : order.status === 'approved'
                                ? 'secondary'
                                : 'outline'
                            }
                            className="text-xs"
                          >
                            {order.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {'\u20B9'}
                          {order.amount.toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <Badge
                    variant={selectedVendor.isActive ? 'default' : 'secondary'}
                  >
                    {selectedVendor.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                  <Badge variant="outline">{selectedVendor.category}</Badge>
                </div>
                <div className="flex items-center gap-1 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < selectedVendor.rating
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-muted-foreground/30'
                      }`}
                    />
                  ))}
                  <span className="text-sm text-muted-foreground ml-2">
                    {selectedVendor.rating}/5
                  </span>
                </div>
                <Separator className="my-4" />
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold">
                      {selectedVendor.totalOrders}
                    </p>
                    <p className="text-xs text-muted-foreground">Total Orders</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold">
                      {'\u20B9'}
                      {(selectedVendor.totalValue / 100000).toFixed(1)}L
                    </p>
                    <p className="text-xs text-muted-foreground">Total Value</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => handleEdit(selectedVendor)}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Vendor
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Download className="w-4 h-4 mr-2" />
                  Export Details
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Printer className="w-4 h-4 mr-2" />
                  Print Details
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // ADD / EDIT VIEW
  return (
    <div className="space-y-6 animate-fade-in">
      {initialLoading && <PageLoader />}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={handleBack}>
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {viewMode === 'add' ? 'Add New Vendor' : 'Edit Vendor'}
          </h1>
          <p className="text-muted-foreground">
            {viewMode === 'add'
              ? 'Create a new vendor entry'
              : `Editing ${selectedVendor?.name}`}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Coffee className="w-4 h-4" />
            Vendor Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Vendor Name</Label>
              <Input
                placeholder="Company name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Contact Person</Label>
              <Input
                placeholder="Contact name"
                value={form.contactPerson}
                onChange={(e) =>
                  setForm({ ...form, contactPerson: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input
                placeholder="+91 XXXXX XXXXX"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                placeholder="email@company.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Address</Label>
              <Textarea
                placeholder="Full address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>GST Number</Label>
              <Input
                placeholder="GST number"
                value={form.gstNumber}
                onChange={(e) =>
                  setForm({ ...form, gstNumber: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>PAN Number</Label>
              <Input
                placeholder="PAN number"
                value={form.panNumber}
                onChange={(e) =>
                  setForm({ ...form, panNumber: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={form.category}
                onValueChange={(value) => setForm({ ...form, category: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {uniqueCategories.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Rating</Label>
              <div className="flex items-center gap-1 pt-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-6 h-6 cursor-pointer ${
                      i < form.rating
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-muted-foreground/30'
                    }`}
                    onClick={() => setForm({ ...form, rating: i + 1 })}
                  />
                ))}
                <span className="text-sm text-muted-foreground ml-2">
                  {form.rating}/5
                </span>
              </div>
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Bank Name</Label>
              <Input
                placeholder="Bank name"
                value={form.bankName}
                onChange={(e) =>
                  setForm({ ...form, bankName: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Bank Account Number</Label>
              <Input
                placeholder="Account number"
                value={form.bankAccount}
                onChange={(e) =>
                  setForm({ ...form, bankAccount: e.target.value })
                }
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={handleBack}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              {viewMode === 'add' ? 'Add Vendor' : 'Save Changes'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
