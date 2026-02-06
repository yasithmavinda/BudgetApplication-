'use client';

import React from 'react';
import { CreditCard, History, Zap, Check } from 'lucide-react';

export default function BillingPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Billing</h1>
        <p className="text-muted-foreground text-lg">Manage your subscription and payment methods.</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        {/* Active Plan */}
        <div className="bg-card border rounded-xl p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3">
            <span className="bg-indigo-100 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-full">ACTIVE</span>
          </div>
          <Zap className="h-8 w-8 text-indigo-600 mb-4" />
          <h2 className="text-xl font-bold">Pro Plan</h2>
          <p className="text-3xl font-bold mt-2">$29<span className="text-base font-normal text-muted-foreground">/mo</span></p>
          <ul className="mt-6 space-y-3">
            {['Unlimited transactions', 'Advanced reporting', 'AI insights', 'Priority support'].map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm">
                <Check className="h-4 w-4 text-green-500" />
                {item}
              </li>
            ))}
          </ul>
          <button className="w-full mt-8 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors">
            Manage Subscription
          </button>
        </div>

        {/* Payment Methods */}
        <div className="bg-card border rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <CreditCard className="h-6 w-6 text-indigo-600" />
              <h2 className="text-xl font-bold">Payment Methods</h2>
            </div>
            <div className="p-4 border rounded-lg flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="h-8 w-12 bg-muted rounded border flex items-center justify-center text-[10px] font-bold">VISA</div>
                <div>
                  <p className="text-sm font-medium">•••• 4242</p>
                  <p className="text-xs text-muted-foreground">Expires 12/26</p>
                </div>
              </div>
              <button className="text-xs text-indigo-600 font-semibold">Edit</button>
            </div>
          </div>
          <button className="w-full py-2 border rounded-lg font-medium hover:bg-muted transition-colors">
            Add New Method
          </button>
        </div>
      </div>

      <div className="bg-card border rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <History className="h-6 w-6 text-indigo-600" />
          <h2 className="text-xl font-bold">Invoices</h2>
        </div>
        <div className="divide-y">
          {[
            { date: 'Feb 1, 2026', amount: '$29.00', status: 'Paid' },
            { date: 'Jan 1, 2026', amount: '$29.00', status: 'Paid' },
          ].map((inv, i) => (
            <div key={i} className="py-3 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{inv.date}</span>
              <span className="font-medium">{inv.amount}</span>
              <span className="text-green-600 font-semibold">{inv.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
