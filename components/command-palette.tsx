'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import { LayoutDashboard, Building2, MapPin, Users, Receipt, ClipboardList, BookOpen, HardHat, UtensilsCrossed, Package, Truck, Coffee, ChartBar as BarChart3, Settings } from 'lucide-react';

const pages = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Projects', href: '/projects', icon: Building2 },
  { name: 'Plots', href: '/plots', icon: MapPin },
  { name: 'Employees', href: '/employees', icon: Users },
  { name: 'Vouchers', href: '/vouchers', icon: Receipt },
  { name: 'Transactions', href: '/transactions', icon: ClipboardList },
  { name: 'Ledgers & Accounts', href: '/ledgers', icon: BookOpen },
  { name: 'Labour Management', href: '/labour', icon: HardHat },
  { name: 'Meal Tracking', href: '/meals', icon: UtensilsCrossed },
  { name: 'Materials', href: '/materials', icon: Package },
  { name: 'Purchase Orders', href: '/purchase-orders', icon: Truck },
  { name: 'Vendors', href: '/vendors', icon: Coffee },
  { name: 'Reports & Analytics', href: '/reports', icon: BarChart3 },
  { name: 'Settings', href: '/settings', icon: Settings },
];

const actions = [
  { name: 'Create new voucher', href: '/vouchers', icon: Receipt },
  { name: 'Add new employee', href: '/employees', icon: Users },
  { name: 'Register labour', href: '/labour', icon: HardHat },
  { name: 'Create purchase order', href: '/purchase-orders', icon: Truck },
  { name: 'Add meal entry', href: '/meals', icon: UtensilsCrossed },
  { name: 'Add new plot', href: '/plots', icon: MapPin },
  { name: 'Add new material', href: '/materials', icon: Package },
  { name: 'Add new vendor', href: '/vendors', icon: Coffee },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const runCommand = (command: () => void) => {
    setOpen(false);
    command();
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Navigation">
          {pages.map((page) => (
            <CommandItem
              key={page.name}
              onSelect={() => runCommand(() => router.push(page.href))}
            >
              <page.icon className="mr-2 h-4 w-4" />
              {page.name}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Quick Actions">
          {actions.map((action) => (
            <CommandItem
              key={action.name}
              onSelect={() => runCommand(() => router.push(action.href))}
            >
              <action.icon className="mr-2 h-4 w-4" />
              {action.name}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
