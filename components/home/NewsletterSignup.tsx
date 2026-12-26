'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useT } from '@/lib/i18n/client';

/** Email signup panel that posts to /api/subscription and reports the result in a toast. */
export function NewsletterSignup() {
  const d = useT().home.newsletter;
  const [email, setEmail] = useState('');

  const subscribe = async (event: React.FormEvent) => {
    event.preventDefault();

    try {
      const response = await fetch('/api/subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || d.failed);
        return;
      }
      toast.success(data.message || d.subscribed);
      setEmail('');
    } catch (error) {
      console.error('Failed to subscribe:', error);
      toast.error(d.connectionFailed);
    }
  };

  return (
    <div className="flex flex-col gap-5 rounded-xl bg-secondary p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h3 className="text-xl font-bold leading-[1.3] tracking-[-0.02em]">{d.title}</h3>
        <p className="mt-1 text-muted-foreground">{d.lead}</p>
      </div>
      <form onSubmit={subscribe} className="flex w-full flex-col gap-2 sm:flex-row lg:max-w-md">
        <Input
          type="email"
          required
          aria-label={d.emailLabel}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={d.placeholder}
          className="h-12 rounded-full px-5"
        />
        <Button type="submit" className="h-12 w-full px-6 sm:w-auto">
          {d.subscribe}
        </Button>
      </form>
    </div>
  );
}
