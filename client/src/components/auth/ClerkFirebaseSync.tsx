'use client';

import { useEffect, useRef } from 'react';
import { useUser } from '@clerk/nextjs';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

/**
 * Automatically syncs the active Clerk user profile into Firebase Firestore (`users/{userId}`)
 * once per session when signed in.
 */
export const ClerkFirebaseSync = () => {
  const { isSignedIn, user } = useUser();
  const syncedIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isSignedIn || !user) {
      syncedIdRef.current = null;
      return;
    }

    if (syncedIdRef.current === user.id) return;
    syncedIdRef.current = user.id;

    const syncUser = async () => {
      try {
        const userRef = doc(db, 'users', user.id);
        await setDoc(
          userRef,
          {
            clerkId: user.id,
            email: user.primaryEmailAddress?.emailAddress || null,
            fullName: user.fullName || user.username || null,
            imageUrl: user.imageUrl || null,
            lastSeenAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch {
        // Non-blocking: Firestore rules or offline mode should never break UI
      }
    };

    syncUser();
  }, [isSignedIn, user]);

  return null;
};

