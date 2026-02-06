'use client';

import React, { useState, useRef, useEffect } from 'react';
import { User, Mail, Shield, Smartphone, Camera, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getUserProfile, updateUserProfile } from '@/app/actions';

export default function ProfilePage() {
  const [isTwoFactorEnabled, setIsTwoFactorEnabled] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [profile, setProfile] = useState<{ name: string; email: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // 1. Load Avatar
    const savedAvatar = localStorage.getItem('wealthguard-avatar');
    if (savedAvatar) {
      setAvatarUrl(savedAvatar);
    }

    // 2. Fetch Profile from Server
    getUserProfile().then((data) => {
      if (data) setProfile(data);
    });
  }, []);

  const handleAvatarChange = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("File is too large! Max size 2MB.");
        return;
      }

      setIsUploading(true);
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setAvatarUrl(result);
        localStorage.setItem('wealthguard-avatar', result);
        window.dispatchEvent(new CustomEvent('wealthguard-avatar-updated'));
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 p-2">
      <div className="flex flex-col gap-1 mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Profile</h1>
        <p className="text-muted-foreground text-lg">Manage your account settings and preferences</p>
      </div>

      <div className="grid gap-6">
        <div className="bg-card border-0 shadow-sm rounded-[1.5rem] overflow-hidden">
          <div className="p-6 border-b border-border/50 bg-muted/20">
            <h2 className="text-xl font-bold">Personal Information</h2>
            <p className="text-sm text-muted-foreground">General information about your profile</p>
          </div>
          <div className="p-6 space-y-8">
            <div className="flex items-center gap-6">
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleFileSelect}
              />
              <div className="relative">
                <div className="h-28 w-28 rounded-full bg-indigo-50 flex items-center justify-center border-4 border-background shadow-md overflow-hidden">
                  {isUploading ? (
                    <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
                  ) : avatarUrl ? (
                    <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
                  ) : (
                    <User className="h-12 w-12 text-indigo-300" />
                  )}
                </div>
                <button
                  onClick={handleAvatarChange}
                  className="absolute bottom-0 right-0 p-2 bg-indigo-600 text-white rounded-full border-4 border-background hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  <Camera className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-lg">{profile?.name || 'Loading...'}</h3>
                <button
                  onClick={handleAvatarChange}
                  disabled={isUploading}
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline disabled:opacity-50"
                >
                  {isUploading ? 'Updating...' : 'Change Profile Photo'}
                </button>
                <p className="text-xs text-muted-foreground">JPG, GIF or PNG. Max size 2MB.</p>
              </div>
            </div>

            <form action={async (formData) => {
              try {
                await updateUserProfile(formData);
                const updated = await getUserProfile();
                if (updated) {
                  setProfile(updated);
                  // Update LocalStorage for instant access by other components
                  localStorage.setItem('wealthguard-profile', JSON.stringify(updated));
                  window.dispatchEvent(new CustomEvent('wealthguard-profile-updated', { detail: updated }));
                }
                alert('Profile updated successfully!');
              } catch (e) {
                alert('Failed to update profile. Please try again.');
                console.error(e);
              }
            }} className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-foreground">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    key={profile?.name}
                    defaultValue={profile?.name || ''}
                    placeholder="Enter your name"
                    className="w-full px-4 py-2.5 rounded-xl border border-input bg-background text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-foreground">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    key={profile?.email}
                    defaultValue={profile?.email || ''}
                    placeholder="Enter your email"
                    className="w-full px-4 py-2.5 rounded-xl border border-input bg-background text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button type="submit" className="px-8 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="bg-card border-0 shadow-sm rounded-[1.5rem] p-6">
          <h2 className="text-xl font-bold mb-1">Security</h2>
          <p className="text-sm text-muted-foreground mb-6">Manage your security preferences</p>
          <div className="space-y-4">
            <div
              onClick={() => setIsTwoFactorEnabled(!isTwoFactorEnabled)}
              className="flex items-center justify-between p-4 border rounded-2xl hover:bg-muted/30 transition-colors cursor-pointer group select-none"
            >
              <div className="flex items-center gap-4">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <Shield className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold">Two-Factor Authentication</p>
                  <p className="text-xs text-muted-foreground">Add an extra layer of security to your account</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className={cn(
                  "w-12 h-7 rounded-full transition-colors relative",
                  isTwoFactorEnabled ? "bg-emerald-500" : "bg-zinc-200 dark:bg-zinc-700"
                )}>
                  <div className={cn(
                    "absolute top-1 w-5 h-5 rounded-full bg-white transition-all transform shadow-sm",
                    isTwoFactorEnabled ? "left-6" : "left-1"
                  )} />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-2xl hover:bg-muted/30 transition-colors cursor-pointer group">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold">Active Sessions</p>
                  <p className="text-xs text-muted-foreground">Manage your active sessions and devices</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md">1 active</span>
                <span className="text-muted-foreground group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
