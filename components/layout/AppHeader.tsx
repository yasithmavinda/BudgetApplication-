'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Bell, Search, Menu, User, LogOut, Settings as SettingsIcon, CreditCard, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useAuth } from '@/components/auth-provider';

import { getUserProfile } from '@/app/actions';

export function AppHeader() {
  const { logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const notificationRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Load avatar and profile
  useEffect(() => {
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

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const closeMenus = () => {
    setShowNotifications(false);
    setShowUserMenu(false);
  };

  return (
    <header className="sticky top-0 z-10 flex h-16 w-full items-center justify-between border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-5 w-5" />
        </Button>
        {/* Removed breadcrumbs as per request */}
      </div>

      <div className="flex items-center gap-4">
        <div className="relative w-full max-w-sm hidden sm:block">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search..."
            className="w-80 pl-9 h-9 bg-muted/50 focus:bg-background transition-all duration-200 border-none focus-visible:ring-1 focus-visible:ring-primary/20"
          />
        </div>

        <div className="flex items-center gap-2 border-l pl-4 ml-2 relative">
          {/* Notifications */}
          <div className="relative" ref={notificationRef}>
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "relative text-muted-foreground hover:text-foreground transition-colors",
                showNotifications && "bg-accent text-foreground"
              )}
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowUserMenu(false);
              }}
            >
              <Bell className="h-5 w-5" />
              <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-red-600 ring-2 ring-background animate-pulse"></span>
            </Button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border bg-card p-4 shadow-xl animate-in fade-in zoom-in duration-200">
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-border/50">
                  <h3 className="font-semibold text-sm">Notifications</h3>
                  <span className="text-[10px] font-medium bg-primary/10 text-primary px-2 py-0.5 rounded-full">3 New</span>
                </div>
                <div className="space-y-3">
                  {[
                    { title: "System Update", desc: "WealthGuard v1.2 is now live.", time: "2h ago", icon: CheckCircle2, color: "text-green-500" },
                    { title: "New Feature", desc: "Try the new Debt Tracker today.", time: "5h ago", icon: LogOut, color: "text-blue-500" },
                  ].map((n, i) => (
                    <div key={i} className="flex gap-3 text-sm hover:bg-muted/50 p-2 rounded-lg transition-colors cursor-pointer">
                      <div className={cn("mt-1", n.color)}><n.icon className="h-4 w-4" /></div>
                      <div>
                        <p className="font-medium text-foreground">{n.title}</p>
                        <p className="text-xs text-muted-foreground leading-snug">{n.desc}</p>
                        <p className="text-[10px] text-muted-foreground mt-1">{n.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <Button variant="ghost" className="w-full mt-4 text-xs h-8 text-primary hover:text-primary hover:bg-primary/5">
                  View all notifications
                </Button>
              </div>
            )}
          </div>

          {/* User Menu */}
          <div className="relative" ref={userMenuRef}>
            <div
              className={cn(
                "h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center border overflow-hidden text-indigo-700 font-semibold text-sm cursor-pointer hover:bg-indigo-200 transition-all duration-200",
                showUserMenu && "ring-2 ring-primary ring-offset-2 ring-offset-background"
              )}
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowNotifications(false);
              }}
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt="User Avatar" className="h-full w-full object-cover" />
              ) : (
                <User className="h-4 w-4" />
              )}
            </div>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl border border-border bg-card p-2 shadow-xl animate-in fade-in zoom-in duration-200">
                <div className="px-3 py-2 border-b border-border/50 mb-1">
                  <p className="text-sm font-semibold">{user?.name || 'User'}</p>
                  <p className="text-xs text-muted-foreground truncate">{user?.email || 'email@example.com'}</p>
                </div>
                <div className="space-y-0.5">
                  <Link
                    href="/app/profile"
                    onClick={closeMenus}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-muted transition-colors"
                  >
                    <User className="h-4 w-4" />
                    <span>Profile</span>
                  </Link>
                  <Link
                    href="/app/settings"
                    onClick={closeMenus}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-muted transition-colors"
                  >
                    <SettingsIcon className="h-4 w-4" />
                    <span>Settings</span>
                  </Link>
                  <Link
                    href="/app/billing"
                    onClick={closeMenus}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-muted transition-colors"
                  >
                    <CreditCard className="h-4 w-4" />
                    <span>Billing</span>
                  </Link>
                </div>
                <div className="pt-1 mt-1 border-t border-border/50">
                  <button
                    onClick={() => {
                      closeMenus();
                      logout();
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm rounded-md text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Log out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
