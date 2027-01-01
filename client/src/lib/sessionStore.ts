import {
  collection,
  addDoc,
  query,
  orderBy,
  limit,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

const IDB_NAME = 'emitytools_sessions_v1';
const IDB_STORE = 'sessions';

export interface LocalToolSession<T = Record<string, unknown>> {
  key: string; // `${userId}:${toolSlug}`
  userId: string;
  toolSlug: string;
  toolName: string;
  summary: string;
  state: T;
  fileBlob?: Blob | null;
  fileName?: string | null;
  fileType?: string | null;
  updatedAt: number;
}

export interface ToolHistoryMetadata {
  id?: string;
  toolSlug: string;
  toolName: string;
  action: string;
  fileName?: string;
  fileSizeBytes?: number;
  summary: string;
  updatedAtMs: number;
}

function openSessionDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const database = req.result;
      if (!database.objectStoreNames.contains(IDB_STORE)) {
        database.createObjectStore(IDB_STORE, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveLocalSession<T = Record<string, unknown>>(
  params: Omit<LocalToolSession<T>, 'key' | 'updatedAt'>
): Promise<void> {
  try {
    const database = await openSessionDB();
    const key = `${params.userId}:${params.toolSlug}`;
    const record: LocalToolSession<T> = {
      ...params,
      key,
      updatedAt: Date.now(),
    };
    await new Promise<void>((resolve, reject) => {
      const tx = database.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    database.close();
  } catch {
    // Fallback / non-blocking if browser blocks IndexedDB (e.g. strict private mode)
  }
}

export async function loadLocalSession<T = Record<string, unknown>>(
  userId: string,
  toolSlug: string
): Promise<LocalToolSession<T> | null> {
  try {
    const database = await openSessionDB();
    const key = `${userId}:${toolSlug}`;
    const result = await new Promise<LocalToolSession<T> | null>((resolve, reject) => {
      const tx = database.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve((req.result as LocalToolSession<T>) || null);
      req.onerror = () => reject(req.error);
    });
    database.close();
    return result;
  } catch {
    return null;
  }
}

export async function clearLocalSession(userId: string, toolSlug: string): Promise<void> {
  try {
    const database = await openSessionDB();
    const key = `${userId}:${toolSlug}`;
    await new Promise<void>((resolve, reject) => {
      const tx = database.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    database.close();
  } catch {}
}

export async function listUserLocalSessions(userId: string): Promise<LocalToolSession[]> {
  try {
    const database = await openSessionDB();
    const all = await new Promise<LocalToolSession[]>((resolve, reject) => {
      const tx = database.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).getAll();
      req.onsuccess = () => resolve((req.result as LocalToolSession[]) || []);
      req.onerror = () => reject(req.error);
    });
    database.close();
    return all
      .filter((s) => s.userId === userId)
      .sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return [];
  }
}

/**
 * Save ONLY lightweight metadata (never raw files/videos) to Firebase Firestore
 * under users/{userId}/tool_history so history persists across devices.
 */
export async function recordToolHistoryMetadata(
  userId: string,
  entry: Omit<ToolHistoryMetadata, 'id' | 'updatedAtMs'>
): Promise<void> {
  if (!userId) return;
  try {
    const colRef = collection(db, 'users', userId, 'tool_history');
    await addDoc(colRef, {
      ...entry,
      updatedAtMs: Date.now(),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking if Firestore rules reject or offline
  }
}

export async function fetchUserHistoryMetadata(
  userId: string,
  maxItems = 15
): Promise<ToolHistoryMetadata[]> {
  if (!userId) return [];
  try {
    const colRef = collection(db, 'users', userId, 'tool_history');
    const q = query(colRef, orderBy('updatedAtMs', 'desc'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ToolHistoryMetadata, 'id'>),
    }));
  } catch {
    return [];
  }
}

