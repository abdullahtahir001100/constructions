'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useSidebar } from './sidebar-context';
import {
  LayoutDashboard,
  Building2,
  MapPin,
  Users,
  Receipt,
  BookOpen,
  HardHat,
  Coffee,
  Package,
  ChartBar as BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Truck,
  UtensilsCrossed,
  ChevronDown,
  UserCheck,
  Briefcase,
  Award,
  Wallet,
  Heart,
  Calculator,
  FileText,
  Receipt as ReceiptIcon,
  Bookmark,
} from 'lucide-react';

interface SubItem {
  name: string;
  href: string;
}

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  subItems?: SubItem[];
}

const navigation: NavItem[] = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Projects', href: '/projects', icon: Building2 },
  { name: 'Plots', href: '/plots', icon: MapPin },
  { name: 'Bookings', href: '/bookings', icon: Bookmark },
  {
    name: 'HR & Employees',
    href: '/employees',
    icon: Users,
    subItems: [
      { name: 'ACR / Employees', href: '/employees' },
      { name: 'Departments', href: '/employees/departments' },
      { name: 'Bonus & Fine', href: '/employees/bonus-fine' },
      { name: 'Payroll & Finance', href: '/employees/payroll' },
      { name: 'HR Management', href: '/employees/hr' },
      { name: 'Accounts', href: '/employees/accounts' },
    ],
  },
  { name: 'Vouchers', href: '/vouchers', icon: Receipt },
  { name: 'Transactions', href: '/transactions', icon: ClipboardList },
  { name: 'Ledgers', href: '/ledgers', icon: BookOpen },
  { name: 'Labour', href: '/labour', icon: HardHat },
  { name: 'Meal Tracking', href: '/meals', icon: UtensilsCrossed },
  { name: 'Materials', href: '/materials', icon: Package },
  { name: 'Purchase Orders', href: '/purchase-orders', icon: Truck },
  { name: 'Vendors', href: '/vendors', icon: Coffee },
  { name: 'Reports', href: '/reports', icon: BarChart3 },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const { collapsed, setCollapsed } = useSidebar();
  const [expandedItem, setExpandedItem] = useState<string | null>('HR & Employees');
  const pathname = usePathname();

  const toggleExpand = (name: string) => {
    setExpandedItem(expandedItem === name ? null : name);
  };

  const isActive = (item: NavItem) => {
    if (item.subItems) {
      return pathname === item.href || pathname?.startsWith(item.href + '?') || pathname?.startsWith(item.href + '/');
    }
    return pathname === item.href || pathname?.startsWith(item.href + '/');
  };

  const isSubActive = (href: string) => {
    return pathname === href;
  };

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-screen bg-[hsl(var(--sidebar))] text-[hsl(var(--sidebar-foreground))] transition-all duration-300 flex flex-col',
        collapsed ? 'w-[68px]' : 'w-[260px]'
      )}
    >
      <div className="flex items-center h-16 px-4 border-b border-white/10">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <div className="min-w-0 animate-fade-in">
              <h1 className="text-sm font-bold tracking-tight truncate">BuildTrack Pro</h1>
              <p className="text-[10px] text-[hsl(var(--sidebar-foreground))]/60 truncate">Construction Management</p>
            </div>
          )}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto scrollbar-thin py-4 px-3">
        <ul className="space-y-1">
          {navigation.map((item) => {
            const active = isActive(item);
            const hasSubItems = item.subItems && item.subItems.length > 0;
            const isExpanded = expandedItem === item.name;

            return (
              <li key={item.name}>
                {hasSubItems ? (
                  <>
                    <button
                      onClick={() => toggleExpand(item.name)}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 w-full',
                        active
                          ? 'bg-[hsl(var(--sidebar-accent))] text-[hsl(var(--sidebar-accent-foreground))]'
                          : 'text-[hsl(var(--sidebar-foreground))]/70 hover:bg-[hsl(var(--sidebar-accent))]/50 hover:text-[hsl(var(--sidebar-accent-foreground))]'
                      )}
                    >
                      <item.icon className={cn('w-5 h-5 flex-shrink-0', active && 'text-primary')} />
                      {!collapsed && (
                        <>
                          <span className="truncate flex-1 text-left">{item.name}</span>
                          <ChevronDown className={cn('w-4 h-4 transition-transform', isExpanded && 'rotate-180')} />
                        </>
                      )}
                    </button>
                    {!collapsed && isExpanded && (
                      <ul className="ml-5 mt-1 space-y-0.5">
                        {item.subItems!.map((sub) => (
                          <li key={sub.name}>
                            <Link
                              href={sub.href}
                              className={cn(
                                'flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium transition-all duration-200',
                                isSubActive(sub.href)
                                  ? 'bg-[hsl(var(--sidebar-accent))] text-[hsl(var(--sidebar-accent-foreground))]'
                                  : 'text-[hsl(var(--sidebar-foreground))]/50 hover:text-[hsl(var(--sidebar-accent-foreground))] hover:bg-[hsl(var(--sidebar-accent))]/30'
                              )}
                            >
                              <div className="w-1.5 h-1.5 rounded-full bg-current" />
                              <span className="truncate">{sub.name}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                ) : (
                  <Link
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group',
                      active
                        ? 'bg-[hsl(var(--sidebar-accent))] text-[hsl(var(--sidebar-accent-foreground))]'
                        : 'text-[hsl(var(--sidebar-foreground))]/70 hover:bg-[hsl(var(--sidebar-accent))]/50 hover:text-[hsl(var(--sidebar-accent-foreground))]'
                    )}
                  >
                    <item.icon className={cn('w-5 h-5 flex-shrink-0', active && 'text-primary')} />
                    {!collapsed && <span className="truncate">{item.name}</span>}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-3 border-t border-white/10">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center w-full py-2 rounded-lg text-[hsl(var(--sidebar-foreground))]/60 hover:bg-[hsl(var(--sidebar-accent))]/50 hover:text-[hsl(var(--sidebar-accent-foreground))] transition-colors"
        >
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </div>
    </aside>
  );
}
