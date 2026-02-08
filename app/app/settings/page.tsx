'use client';

import React, { useState, useEffect } from 'react';
import { Settings, Bell, Palette, Globe, Lock, Check, HelpCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/theme-provider';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const [activeSettings, setActiveSettings] = useState<{ [key: string]: boolean }>({
    'Notifications': true,
    'Privacy': false,
    'General': true
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleSetting = (label: string) => {
    setActiveSettings(prev => ({
      ...prev,
      [label]: !prev[label]
    }));
  };

  const [helpOpen, setHelpOpen] = useState(false);

  const sections = [
    { icon: Settings, label: 'General', desc: 'Basic application settings' },
    { icon: Palette, label: 'Appearance', desc: mounted ? `Current theme: ${theme === 'dark' ? 'Dark Mode' : 'Light Mode'}` : 'Current theme: Loading...' },
    { icon: Bell, label: 'Notifications', desc: activeSettings['Notifications'] ? 'Push notifications enabled' : 'Push notifications disabled' },
    { icon: Globe, label: 'Language', desc: 'Regional and language settings' },
    { icon: Lock, label: 'Privacy', desc: activeSettings['Privacy'] ? 'Enhanced privacy enabled' : 'Enhanced privacy disabled' },
    { icon: HelpCircle, label: 'Help & Support', desc: 'Guides and FAQs' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 p-2">
      <div className="flex flex-col gap-1 mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Settings</h1>
        <p className="text-muted-foreground text-lg">Configure your application exactly how you want it</p>
      </div>

      <div className="grid gap-4">
        {sections.map((s, i) => (
          <div
            key={i}
            onClick={() => {
              if (s.label === 'Appearance') {
                setTheme(theme === 'dark' ? 'light' : 'dark');
              } else if (s.label === 'Help & Support') {
                setHelpOpen(true);
              } else {
                toggleSetting(s.label);
              }
            }}
            className="bg-card border-0 shadow-sm rounded-[1.5rem] p-6 flex items-center justify-between hover:shadow-md transition-all cursor-pointer group select-none"
          >
            <div className="flex items-center gap-5">
              <div className="h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
                <s.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="font-bold text-lg text-foreground">{s.label}</p>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </div>
            </div>

            {/* ... controls ... */}
            <div className="flex items-center gap-3">
              {(s.label === 'Notifications' || s.label === 'Privacy' || s.label === 'General') && (
                <div className={cn(
                  "w-12 h-7 rounded-full transition-colors relative",
                  activeSettings[s.label] ? "bg-indigo-600" : "bg-zinc-200 dark:bg-zinc-700"
                )}>
                  <div className={cn(
                    "absolute top-1 w-5 h-5 rounded-full bg-white transition-all transform shadow-sm",
                    activeSettings[s.label] ? "left-6" : "left-1"
                  )} />
                </div>
              )}
              {s.label === 'Appearance' && (
                <div className="text-xs font-bold px-3 py-1.5 bg-muted rounded-lg border-0">
                  {mounted ? (theme === 'dark' ? 'Dark Mode' : 'Light Mode') : '...'}
                </div>
              )}
              {s.label === 'Language' && (
                <div className="text-sm font-bold text-muted-foreground">English (US)</div>
              )}
            </div>
          </div>
        ))}
      </div>

      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Help & Support</DialogTitle>
            <DialogDescription>
              Guides to help you get the most out of FinSet.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <span className="bg-indigo-100 text-indigo-600 w-6 h-6 rounded-full flex items-center justify-center text-xs">1</span>
                Daily Ledger
              </h3>
              <p className="text-sm text-muted-foreground">
                Track your daily income and expenses.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <span className="bg-indigo-100 text-indigo-600 w-6 h-6 rounded-full flex items-center justify-center text-xs">2</span>
                Debt Simplifier
              </h3>
              <p className="text-sm text-muted-foreground">
                Easily settle shared expenses. Add all your IOUs/Receipts, and the system will calculate the most efficient way to settle debts with the fewest transactions.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <span className="bg-indigo-100 text-indigo-600 w-6 h-6 rounded-full flex items-center justify-center text-xs">3</span>
                Reports
              </h3>
              <p className="text-sm text-muted-foreground">
                Generate PDF reports of your transactions. You can now filter specific dates to get a tailored report.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
