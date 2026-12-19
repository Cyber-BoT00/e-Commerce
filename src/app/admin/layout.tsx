'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const ADMIN_EMAIL = (process.env.NEXT_PUBLIC_ADMIN_EMAIL || '').trim().toLowerCase();

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const verifyAdmin = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const userEmail = (user?.email || '').trim().toLowerCase();

      if (!user || (ADMIN_EMAIL && userEmail !== ADMIN_EMAIL)) {
        // Silently bounce non-admins back to the storefront
        router.replace('/');
        return;
      }

      setAllowed(true);
    };

    verifyAdmin();
  }, [router]);

  if (!allowed) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-5 h-5 animate-spin text-[#E89A97]" />
      </div>
    );
  }

  return <>{children}</>;
}