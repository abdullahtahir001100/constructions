'use client';

import { Sidebar } from './sidebar';
import { Header } from './header';
import { CommandPalette } from '@/components/command-palette';
import { useSidebar } from './sidebar-context';
import { cn } from '@/lib/utils';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { collapsed } = useSidebar();
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className={cn(
        'transition-all duration-300',
        collapsed ? 'lg:pl-[68px]' : 'lg:pl-[260px]'
      )}>
        <Header />
        <main className="p-6 max-w-full">{children}</main>
      </div>
      <CommandPalette />
    </div>
  );
}
