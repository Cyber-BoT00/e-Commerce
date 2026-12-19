import { createClient } from '@/lib/supabase/client';

export async function requireLogin(actionLabel = 'continue'): Promise<boolean> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    window.dispatchEvent(
      new CustomEvent('shefinds_toast', {
        detail: {
          text: `Please login to ${actionLabel}.`,
          type: 'wishlist',
        },
      })
    );
    window.location.href = '/login';
    return false;
  }

  return true;
}