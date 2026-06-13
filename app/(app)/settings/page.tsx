'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PageLoader } from '@/components/ui/page-loader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useTheme } from 'next-themes';
import { useSidebar } from '../../../components/layout/sidebar-context';


import {
  Settings,
  Building2,
  Users,
  Shield,
  Bell,
  FileText,
  Database,
  Palette,
  Save,
  Upload,
} from 'lucide-react';

interface CompanySettings {
  companyName: string;
  gstNumber: string;
  panNumber: string;
  phone: string;
  address: string;
  currency: string;
  financialYearStart: string;
}

interface FinancialSettings {
  paymentPrefix: string;
  receiptPrefix: string;
  journalPrefix: string;
  contraPrefix: string;
  poPrefix: string;
  poNextNumber: string;
  autoPostVouchers: boolean;
  multiLevelApproval: boolean;
  roundOff: boolean;
}

interface NotificationSettings {
  [key: string]: boolean;
}

interface AppearanceSettings {
  theme: 'light' | 'dark' | 'system';
  collapsibleSidebar: boolean;
  compactMode: boolean;
}

const initialCompany: CompanySettings = {
  companyName: 'BuildTrack Construction Pvt. Ltd.',
  gstNumber: '06AABCB1234R1ZM',
  panNumber: 'AABCB1234R',
  phone: '+91 124 456 7890',
  address: 'Sector 12, Industrial Area, Gurgaon, Haryana - 122001',
  currency: 'inr',
  financialYearStart: 'april',
};

const initialFinancial: FinancialSettings = {
  paymentPrefix: 'PV-',
  receiptPrefix: 'RV-',
  journalPrefix: 'JV-',
  contraPrefix: 'CV-',
  poPrefix: 'PO-',
  poNextNumber: '0157',
  autoPostVouchers: true,
  multiLevelApproval: false,
  roundOff: true,
};

const initialNotifications: NotificationSettings = {
  'voucher-approval': true,
  'low-stock': true,
  'leave-requests': true,
  'payment-reminders': false,
  'daily-attendance': true,
  'project-milestones': false,
  'meal-cost-alerts': true,
};



const mockUsers = [
  { id: '1', name: 'Admin User', email: 'admin@buildtrack.com', role: 'admin', status: 'active' },
  { id: '2', name: 'Rajesh Kumar', email: 'rajesh@buildtrack.com', role: 'manager', status: 'active' },
  { id: '3', name: 'Priya Sharma', email: 'priya@buildtrack.com', role: 'accountant', status: 'active' },
  { id: '4', name: 'Vikram Singh', email: 'vikram@buildtrack.com', role: 'supervisor', status: 'active' },
  { id: '5', name: 'Sunita Devi', email: 'sunita@buildtrack.com', role: 'staff', status: 'inactive' },
];

const auditLog = [
  { time: '2025-05-14 14:32:05', user: 'Admin', action: 'APPROVE', table: 'vouchers', details: 'Approved PV-0042' },
  { time: '2025-05-14 14:15:22', user: 'Priya S.', action: 'CREATE', table: 'vouchers', details: 'Created PV-0042' },
  { time: '2025-05-14 11:45:00', user: 'Rajesh K.', action: 'UPDATE', table: 'plots', details: 'Updated plot A-12 status to sold' },
  { time: '2025-05-14 10:30:15', user: 'Vikram S.', action: 'CREATE', table: 'labour_attendance', details: 'Marked attendance for 9 labour' },
  { time: '2025-05-13 16:20:45', user: 'Admin', action: 'CREATE', table: 'purchase_orders', details: 'Created PO-0156' },
  { time: '2025-05-13 14:10:30', user: 'Priya S.', action: 'APPROVE', table: 'vouchers', details: 'Approved PV-0041' },
  { time: '2025-05-13 09:00:00', user: 'System', action: 'ALERT', table: 'inventory', details: 'Low stock alert: TMT Steel Bars' },
  { time: '2025-05-12 17:45:00', user: 'Admin', action: 'UPDATE', table: 'settings', details: 'Updated company profile' },
  { time: '2025-05-12 11:20:00', user: 'Sunita D.', action: 'CREATE', table: 'leaves', details: 'Applied leave for May 15' },
  { time: '2025-05-11 09:30:00', user: 'System', action: 'BACKUP', table: 'system', details: 'Daily backup completed' },
];

const notificationLabels: Record<string, { label: string; desc: string }> = {
  'voucher-approval': { label: 'Voucher approval requests', desc: 'Notify when vouchers need your approval' },
  'low-stock': { label: 'Low stock alerts', desc: 'Alert when material stock falls below minimum' },
  'leave-requests': { label: 'Leave requests', desc: 'Notify on new leave applications' },
  'payment-reminders': { label: 'Payment reminders', desc: 'Remind about pending payments and dues' },
  'daily-attendance': { label: 'Daily attendance summary', desc: 'Daily summary of labour attendance' },
  'project-milestones': { label: 'Project milestone updates', desc: 'Updates on project progress and milestones' },
  'meal-cost-alerts': { label: 'Meal cost alerts', desc: 'Alert when meal costs exceed daily budget' },
};

const roleColors: Record<string, string> = {
  admin: 'bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400',
  manager: 'bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400',
  accountant: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400',
  supervisor: 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400',
  staff: 'bg-slate-100 text-slate-700 dark:bg-slate-950/40 dark:text-slate-400',
};

export default function SettingsPage() {
  const [initialLoading, setInitialLoading] = useState(true);
  const [company, setCompany] = useState<CompanySettings>(initialCompany);

  useEffect(() => {
    const t = setTimeout(() => setInitialLoading(false), 500);
    return () => clearTimeout(t);
  }, []);
  const [financial, setFinancial] = useState<FinancialSettings>(initialFinancial);
  const [notifications, setNotifications] = useState<NotificationSettings>(initialNotifications);
  const [appearance, setAppearance] = useState({
     theme: 'light',
  collapsibleSidebar: true,
  compactMode: false,
  });
 
  const [users, setUsers] = useState(mockUsers);
  const [savedCompany, setSavedCompany] = useState(false);
  const [savedFinancial, setSavedFinancial] = useState(false);
  const { collapsed, setCollapsed } = useSidebar();
  
  const [savedNotifications, setSavedNotifications] = useState(false);
  const [savedAppearance, setSavedAppearance] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('staff');
  // const [Theme,SetTheme] = useTheme();
    const { theme, setTheme } = useTheme();
  




  const handleSaveFinancial = () => {
    setSavedFinancial(true);
    setTimeout(() => setSavedFinancial(false), 2000);
  };

  const handleSaveNotifications = () => {
    setSavedNotifications(true);
    setTimeout(() => setSavedNotifications(false), 2000);
  };

 

  const handleInviteUser = () => {
    if (inviteEmail) {
      const newUser = {
        id: String(users.length + 1),
        name: inviteEmail.split('@')[0],
        email: inviteEmail,
        role: inviteRole,
        status: 'active' as const,
      };
      setUsers([...users, newUser]);
      setInviteEmail('');
      setInviteRole('staff');
      setShowInvite(false);
    }
  };

  const handleRoleChange = (userId: string, newRole: string) => {
    setUsers(
      users.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
    );
  };
     const handleSaveCompany = () => {
    setSavedCompany(true);
    setTimeout(() => setSavedCompany(false), 5000);
   
  }; 
  const handleSaveAppearance = () => {
    setSavedAppearance(true);
    setTimeout(() => setSavedAppearance(false), 2000);
       if (appearance.theme === 'dark') {
      setTheme('dark');
    }
    else if(appearance.theme === 'system'){
      setTheme('system')
    }
    else{
    setTheme('light')
    }
     if (appearance.collapsibleSidebar === true && collapsed === false) {
      setCollapsed(!collapsed)
     }
       if (appearance.collapsibleSidebar === false && collapsed === true) {
      setCollapsed(!collapsed)
     }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {initialLoading && <PageLoader />}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Configure your application preferences and administration
        </p>
      </div>

      <Tabs defaultValue="company">
        <TabsList className="flex-wrap">
          <TabsTrigger value="company">
            <Building2 className="w-4 h-4 mr-1" />
            Company
          </TabsTrigger>
          <TabsTrigger value="users">
            <Users className="w-4 h-4 mr-1" />
            Users
          </TabsTrigger>
          <TabsTrigger value="financial">
            <FileText className="w-4 h-4 mr-1" />
            Financial
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="w-4 h-4 mr-1" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="appearance">
            <Palette className="w-4 h-4 mr-1" />
            Appearance
          </TabsTrigger>
          <TabsTrigger value="audit">
            <Shield className="w-4 h-4 mr-1" />
            Audit Log
          </TabsTrigger>
        </TabsList>

        {/* COMPANY TAB */}
        <TabsContent value="company" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Company Profile</CardTitle>
              <CardDescription>
                Manage your company information and branding
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Building2 className="w-10 h-10 text-primary" />
                </div>
                <div>
                  <Button variant="outline" size="sm">
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Logo
                  </Button>
                  <p className="text-xs text-muted-foreground mt-1">
                    PNG, JPG up to 2MB
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Company Name</Label>
                  <Input
                    value={company.companyName}
                    onChange={(e) =>
                      setCompany({ ...company, companyName: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>GST Number</Label>
                  <Input
                    value={company.gstNumber}
                    onChange={(e) =>
                      setCompany({ ...company, gstNumber: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>PAN Number</Label>
                  <Input
                    value={company.panNumber}
                    onChange={(e) =>
                      setCompany({ ...company, panNumber: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input
                    value={company.phone}
                    onChange={(e) =>
                      setCompany({ ...company, phone: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Address</Label>
                <Input
                  value={company.address}
                  onChange={(e) =>
                    setCompany({ ...company, address: e.target.value })
                  }
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Currency</Label>
                  <Select
                    value={company.currency}
                    onValueChange={(v) =>
                      setCompany({ ...company, currency: v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="inr">INR - Indian Rupee</SelectItem>
                      <SelectItem value="usd">USD - US Dollar</SelectItem>
                      <SelectItem value="aed">AED - UAE Dirham</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Financial Year Start</Label>
                  <Select
                    value={company.financialYearStart}
                    onValueChange={(v) =>
                      setCompany({ ...company, financialYearStart: v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="april">April</SelectItem>
                      <SelectItem value="january">January</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end">
                <Button onClick={handleSaveCompany}>
                  <Save className="w-4 h-4 mr-2" />
                  {savedCompany ? 'Saved!' : 'Save Changes'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* USERS TAB */}
        <TabsContent value="users" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">User Management</CardTitle>
                  <CardDescription>
                    Manage user accounts and role assignments
                  </CardDescription>
                </div>
                <Button
                  size="sm"
                  onClick={() => setShowInvite(!showInvite)}
                >
                  <Users className="w-4 h-4 mr-2" />
                  Invite User
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {showInvite && (
                <div className="p-4 rounded-lg border bg-muted/30 space-y-3">
                  <Label className="text-sm font-semibold">Invite New User</Label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <Input
                      placeholder="Email address"
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                    />
                    <Select value={inviteRole} onValueChange={setInviteRole}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="manager">Manager</SelectItem>
                        <SelectItem value="accountant">Accountant</SelectItem>
                        <SelectItem value="supervisor">Supervisor</SelectItem>
                        <SelectItem value="staff">Staff</SelectItem>
                      </SelectContent>
                    </Select>
                    <div className="flex gap-2">
                      <Button onClick={handleInviteUser} className="flex-1">
                        Send Invite
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setShowInvite(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </div>
              )}
              <div className="rounded-lg border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>User</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-[180px]">Change Role</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="text-xs">
                                {user.name
                                  .split(' ')
                                  .map((n) => n[0])
                                  .join('')}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{user.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {user.email}
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={`${roleColors[user.role] || ''} border-0 text-xs capitalize`}
                            variant="outline"
                          >
                            {user.role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              user.status === 'active' ? 'default' : 'secondary'
                            }
                            className="text-xs"
                          >
                            {user.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Select
                            value={user.role}
                            onValueChange={(v) =>
                              handleRoleChange(user.id, v)
                            }
                          >
                            <SelectTrigger className="h-8 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="admin">Admin</SelectItem>
                              <SelectItem value="manager">Manager</SelectItem>
                              <SelectItem value="accountant">
                                Accountant
                              </SelectItem>
                              <SelectItem value="supervisor">
                                Supervisor
                              </SelectItem>
                              <SelectItem value="staff">Staff</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* FINANCIAL TAB */}
        <TabsContent value="financial" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Financial Configuration</CardTitle>
              <CardDescription>
                Set up numbering systems and accounting preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold mb-3">
                  Voucher Numbering
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Payment Voucher Prefix</Label>
                    <Input
                      value={financial.paymentPrefix}
                      onChange={(e) =>
                        setFinancial({
                          ...financial,
                          paymentPrefix: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Receipt Voucher Prefix</Label>
                    <Input
                      value={financial.receiptPrefix}
                      onChange={(e) =>
                        setFinancial({
                          ...financial,
                          receiptPrefix: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Journal Voucher Prefix</Label>
                    <Input
                      value={financial.journalPrefix}
                      onChange={(e) =>
                        setFinancial({
                          ...financial,
                          journalPrefix: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Contra Voucher Prefix</Label>
                    <Input
                      value={financial.contraPrefix}
                      onChange={(e) =>
                        setFinancial({
                          ...financial,
                          contraPrefix: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </div>
              <Separator />
              <div>
                <h3 className="text-sm font-semibold mb-3">
                  Purchase Order Numbering
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>PO Prefix</Label>
                    <Input
                      value={financial.poPrefix}
                      onChange={(e) =>
                        setFinancial({
                          ...financial,
                          poPrefix: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Next Number</Label>
                    <Input
                      value={financial.poNextNumber}
                      onChange={(e) =>
                        setFinancial({
                          ...financial,
                          poNextNumber: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </div>
              <Separator />
              <div>
                <h3 className="text-sm font-semibold mb-3">
                  Accounting Preferences
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Auto-post vouchers to ledger</Label>
                      <p className="text-xs text-muted-foreground">
                        Automatically create ledger entries on voucher approval
                      </p>
                    </div>
                    <Switch
                      checked={financial.autoPostVouchers}
                      onCheckedChange={(v) =>
                        setFinancial({ ...financial, autoPostVouchers: v })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Multi-level approval</Label>
                      <p className="text-xs text-muted-foreground">
                        Require approval from manager before accountant
                      </p>
                    </div>
                    <Switch
                      checked={financial.multiLevelApproval}
                      onCheckedChange={(v) =>
                        setFinancial({
                          ...financial,
                          multiLevelApproval: v,
                        })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Round off to nearest rupee</Label>
                      <p className="text-xs text-muted-foreground">
                        Auto-round amounts in vouchers and invoices
                      </p>
                    </div>
                    <Switch
                      checked={financial.roundOff}
                      onCheckedChange={(v) =>
                        setFinancial({ ...financial, roundOff: v })
                      }
                    />
                  </div>
                </div>
              </div>
              <div className="flex justify-end">
                <Button onClick={handleSaveFinancial}>
                  <Save className="w-4 h-4 mr-2" />
                  {savedFinancial ? 'Saved!' : 'Save Changes'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* NOTIFICATIONS TAB */}
        <TabsContent value="notifications" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Notification Settings</CardTitle>
              <CardDescription>
                Configure email and in-app notification preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(notificationLabels).map(([key, { label, desc }]) => (
                <div key={key} className="flex items-center justify-between py-2">
                  <div>
                    <Label>{label}</Label>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                  <Switch
                    checked={notifications[key] ?? false}
                    onCheckedChange={(v) =>
                      setNotifications({ ...notifications, [key]: v })
                    }
                  />
                </div>
              ))}
              <Separator />
              <div className="flex justify-end">
                <Button onClick={handleSaveNotifications}>
                  <Save className="w-4 h-4 mr-2" />
                  {savedNotifications ? 'Saved!' : 'Save Changes'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* APPEARANCE TAB */}
        <TabsContent value="appearance" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Appearance</CardTitle>
              <CardDescription>
                Customize the look and feel of your application
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label className="text-sm font-semibold">Theme</Label>
                <p className="text-xs text-muted-foreground mb-3">
                  Choose your preferred color scheme
                </p>
                <div className="grid grid-cols-3 gap-3">
                  <div
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                      appearance.theme === 'light'
                        ? 'border-primary shadow-sm'
                        : 'border-transparent hover:border-muted-foreground/20'
                    }`}
                    onClick={() =>
                      setAppearance({ ...appearance, theme: 'light' })
                    }
                  >
                    <div className="w-full h-8 rounded bg-slate-100 mb-2" />
                    <p className="text-xs text-center font-medium">Light</p>
                    {appearance.theme === 'light' && (
                      <p className="text-xs text-center text-primary mt-1">
                        Active
                      </p>
                    )}
                  </div>
                  <div
                    className={`border-2 rounded-lg p-4 cursor-pointer bg-slate-900 transition-all ${
                      appearance.theme === 'dark'
                        ? 'border-primary shadow-sm'
                        : 'border-transparent hover:border-muted-foreground/20'
                    }`}
                    onClick={() =>
                      setAppearance({ ...appearance, theme: 'dark' })
                    }
                  >
                    <div className="w-full h-8 rounded bg-slate-800 mb-2" />
                    <p className="text-xs text-center font-medium text-slate-300">
                      Dark
                    </p>
                    {appearance.theme === 'dark' && (
                      <p className="text-xs text-center text-primary mt-1">
                        Active
                      </p>
                    )}
                  </div>
                  <div
                    className={`border-2 rounded-lg p-4 cursor-pointer bg-gradient-to-b from-white to-slate-900 transition-all ${
                      appearance.theme === 'system'
                        ? 'border-primary shadow-sm'
                        : 'border-transparent hover:border-muted-foreground/20'
                    }`}
                    onClick={() =>
                      setAppearance({ ...appearance, theme: 'system' })
                    }
                  >
                    <div className="w-full h-8 rounded bg-gradient-to-r from-slate-100 to-slate-800 mb-2" />
                    <p className="text-xs text-center font-medium">System</p>
                    {appearance.theme === 'system' && (
                      <p className="text-xs text-center text-primary mt-1">
                        Active
                      </p>
                    )}
                  </div>
                </div>
              </div>
              <Separator />
              <div>
                <Label className="text-sm font-semibold">Sidebar</Label>
                <p className="text-xs text-muted-foreground mb-3">
                  Configure sidebar behavior
                </p>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Collapsible sidebar</Label>
                    <Switch
                      checked={appearance.collapsibleSidebar}
                      onCheckedChange={(v) =>
                        setAppearance({
                          ...appearance,
                          collapsibleSidebar: v,
                        })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Compact mode</Label>
                    <Switch
                      checked={appearance.compactMode}
                      onCheckedChange={(v) =>
                        setAppearance({
                          ...appearance,
                          compactMode: v,
                        })
                      }
                    />
                  </div>
                </div>
              </div>
              <div className="flex justify-end">
                <Button onClick={handleSaveAppearance}>
                  <Save className="w-4 h-4 mr-2" />
                  {savedAppearance ? 'Saved!' : 'Save Changes'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AUDIT LOG TAB */}
        <TabsContent value="audit" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Audit Log</CardTitle>
                  <CardDescription>
                    Track all system activities and changes
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm">
                  <Database className="w-4 h-4 mr-2" />
                  Export Log
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Timestamp</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Table</TableHead>
                    <TableHead>Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {auditLog.map((log, i) => (
                    <TableRow key={i}>
                      <TableCell className="text-xs font-mono text-muted-foreground">
                        {log.time}
                      </TableCell>
                      <TableCell className="text-sm">{log.user}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs font-mono">
                          {log.action}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs font-mono">
                        {log.table}
                      </TableCell>
                      <TableCell className="text-sm">{log.details}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
