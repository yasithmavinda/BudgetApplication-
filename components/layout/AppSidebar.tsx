'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Wallet,
  Users,
  History,
  Settings,
  PieChart,
  ShieldCheck,
  Split
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { name: 'Overview', href: '/app', icon: LayoutDashboard },
  { name: 'Daily Ledger', href: '/app/ledger', icon: Wallet },
  { name: 'Lending Vault', href: '/app/lending', icon: Users },
  { name: 'Reports', href: '/app/reports', icon: PieChart },
  { name: 'Debt Simplifier', href: '/app/tools/split', icon: Split },
  { name: 'History', href: '/app/history', icon: History },
];

import { getUserProfile } from '@/app/actions';

export function AppSidebar() {
  const pathname = usePathname();
  const [avatarUrl, setAvatarUrl] = React.useState<string | null>(null);
  const [user, setUser] = React.useState<{ name: string; email: string } | null>(null);

  React.useEffect(() => {
    const loadData = async () => {
      const savedAvatar = localStorage.getItem('wealthguard-avatar');
      setAvatarUrl(savedAvatar);

      // 1. Try LocalStorage for instant render
      const savedProfile = localStorage.getItem('wealthguard-profile');
      if (savedProfile) {
        try {
          setUser(JSON.parse(savedProfile));
        } catch (e) {
          console.error("Failed to parse profile", e);
        }
      }

      // 2. Fetch fresh from server and update local storage
      const profile = await getUserProfile();
      if (profile) {
        setUser(profile);
        localStorage.setItem('wealthguard-profile', JSON.stringify(profile));
      }
    };

    loadData();
    window.addEventListener('wealthguard-avatar-updated', loadData);
    window.addEventListener('wealthguard-profile-updated', loadData);
    return () => {
      window.removeEventListener('wealthguard-avatar-updated', loadData);
      window.removeEventListener('wealthguard-profile-updated', loadData);
    }
  }, []);

  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col bg-card pb-4 pt-6 md:flex border-r-0 shadow-lg shadow-gray-100/50">
      <div className="flex h-12 items-center px-8 mb-8">
        <div className="flex items-center justify-center h-8 w-8 rounded-full bg-indigo-600 text-white mr-3">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <span className="text-xl font-extrabold tracking-tight text-foreground">
          FinSet
        </span>
      </div>

      <div className="flex-1 px-4 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/app' && pathname?.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center px-4 py-3 text-sm font-medium rounded-2xl transition-all duration-200",
                isActive
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className={cn("mr-3 h-5 w-5 flex-shrink-0 transition-colors", isActive ? "text-white" : "text-muted-foreground group-hover:text-foreground")} />
              {item.name}
            </Link>
          );
        })}
      </div>

      <div className="px-4 mt-auto space-y-2">
        <div className="bg-gradient-to-tr from-indigo-50/50 to-purple-50/50 dark:from-zinc-900 dark:to-zinc-800 border border-border/50 rounded-2xl p-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-white flex items-center justify-center text-indigo-600 shadow-sm font-bold text-xs ring-2 ring-white">
              {avatarUrl ? (
                <img src={avatarUrl} alt="User" className="h-full w-full object-cover rounded-full" />
              ) : (
                "AD"
              )}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-bold text-foreground truncate">{user?.name || 'Loading...'}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email || 'Loading...'}</p>
            </div>
          </div>
        </div>

        <Link
          href="/app/settings"
          className="group flex items-center px-4 py-3 text-sm font-medium rounded-2xl text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <Settings className="mr-3 h-5 w-5 flex-shrink-0 text-muted-foreground group-hover:text-foreground" />
          Settings
        </Link>
      </div>
    </aside>
  );
}
