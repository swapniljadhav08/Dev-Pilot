'use client';

import { useEffect, useState } from 'react';
import { api, fetchCurrentUser } from '@/lib/api';

export function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const hydrate = async () => {
      if (!api.getAccessToken()) {
        setReady(true);
        return;
      }

      try {
        await fetchCurrentUser();
      } catch {
        api.clearTokens();
      } finally {
        setReady(true);
      }
    };

    hydrate();
  }, []);

  if (!ready) {
    return null;
  }

  return <>{children}</>;
}
