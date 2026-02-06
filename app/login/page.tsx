'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth-provider';
import { ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const [loginId, setLoginId] = useState('');
  const [error, setError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  // Animation State
  const [normalizedMousePos, setNormalizedMousePos] = useState({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setNormalizedMousePos({
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(false);

    await new Promise(resolve => setTimeout(resolve, 800));

    const success = login(loginId, password);
    if (success) {
      router.push('/app');
    } else {
      setError(true);
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <Loader2 className="h-8 w-8 text-[#00df81] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-black relative overflow-hidden font-sans antialiased text-white p-4">

      {/* Antigravity Dots Background */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        {[...Array(30)].map((_, i) => (
          <div
            key={i}
            className="absolute h-1 w-1 bg-white rounded-full transition-transform duration-1000 ease-out"
            style={{
              left: `${(i * 137) % 100}%`,
              top: `${(i * 193) % 100}%`,
              transform: `translate(${(normalizedMousePos.x - 0.5) * (i + 5) * 8}px, ${(normalizedMousePos.y - 0.5) * (i + 5) * 8}px)`,
            }}
          />
        ))}
        {[...Array(15)].map((_, i) => (
          <div
            key={`circle-${i}`}
            className="absolute h-3 w-3 border border-white/40 rounded-full transition-transform duration-1000 ease-out"
            style={{
              left: `${(i * 223) % 100}%`,
              top: `${(i * 317) % 100}%`,
              transform: `translate(${(normalizedMousePos.x - 0.5) * (i + 2) * 12}px, ${(normalizedMousePos.y - 0.5) * (i + 2) * 12}px)`,
            }}
          />
        ))}
      </div>

      {/* Header / Logo Area */}
      <div className="z-10 absolute top-8 left-8 flex items-center gap-2">
        <div className="h-8 w-8 text-[#00df81]">
          <ShieldCheck className="h-full w-full" />
        </div>
        <span className="text-xl font-bold tracking-tight">ecruitify</span>
      </div>

      <div className="z-10 absolute top-8 right-8 flex items-center gap-2 text-xs font-medium opacity-80">
        <span className="flex items-center gap-1">🇺🇸 EN</span>
      </div>

      <div className="z-10 w-full max-w-[440px] flex flex-col items-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center h-20 w-20 rounded-3xl bg-white/5 text-[#00df81] mb-2">
            <ShieldCheck className="h-10 w-10" />
          </div>
          <h2 className="text-4xl font-medium tracking-tight">Sign in</h2>
          <p className="text-white/60 text-sm">
            Sign in and start managing your candidates!
          </p>
        </div>

        <form onSubmit={handleSubmit} className="w-full space-y-5 px-4 sm:px-0">
          <div className="space-y-4">
            <div className="relative group">
              <Input
                type="text"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="Login"
                className="h-14 bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-2xl focus:ring-[#00df81]/20 focus:border-[#00df81]/30 transition-all px-6"
              />
            </div>

            <div className="relative group">
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className={cn(
                  "h-14 bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-2xl focus:ring-[#00df81]/20 focus:border-[#00df81]/30 transition-all px-6",
                  error && "border-red-500/50 bg-red-500/10"
                )}
              />
              {error && (
                <div className="flex items-center gap-1.5 text-red-400 text-xs mt-2 ml-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>Invalid credentials. Use username 'yasith' and password 'admin'.</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between px-1">
            <label className="flex items-center gap-2 cursor-pointer group">
              <div className="h-4 w-4 rounded border border-white/20 bg-white/5 group-hover:border-[#00df81]/50 transition-colors flex items-center justify-center">
                <div className="h-2 w-2 rounded-sm bg-[#00df81] opacity-0 group-hover:opacity-20 transition-opacity" />
              </div>
              <span className="text-xs text-white/60 group-hover:text-white/80 transition-colors">Remember me</span>
            </label>
            <button type="button" className="text-xs text-[#00df81]/70 hover:text-[#00df81] transition-colors">
              Forgot password?
            </button>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-14 bg-[#00df81] hover:bg-[#00f08e] text-black font-bold rounded-2xl shadow-xl shadow-[#00df81]/10 group transition-all duration-300"
          >
            {isSubmitting ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              "Login"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
