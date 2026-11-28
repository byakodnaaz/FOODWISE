import type { FoodwiseWorkspaceState } from '../types';

const STORAGE_KEY = 'foodwise_workspace_v1';
const DB_NAME = 'foodwise_idb';
const STORE_NAME = 'workspace';

function generateDeviceId(): string {
  const existing = localStorage.getItem('foodwise_device_id');
  if (existing) return existing;
  const created = `fw-${crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)}`;
  localStorage.setItem('foodwise_device_id', created);
  return created;
}

export function createInitialState(): FoodwiseWorkspaceState {
  return {
    deviceId: typeof localStorage !== 'undefined' ? generateDeviceId() : 'fw-local',
    profile: null,
    inventory: [],
    surplusListings: [],
    cropListings: [],
    ngos: [],
    communityRequests: [],
    priceEntries: [],
    mealPlan: [],
    notifications: [],
    readNotificationIds: [],
    chatSessions: [],
    activeChatId: null,
    impactActivities: [],
    lastCloudSyncAt: null,
  };
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function loadWorkspaceSync(): FoodwiseWorkspaceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<FoodwiseWorkspaceState>;
    return { ...createInitialState(), ...parsed };
  } catch {
    return createInitialState();
  }
}

export async function loadWorkspaceFromIdb(): Promise<FoodwiseWorkspaceState | null> {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get('state');
      getReq.onsuccess = () => resolve(getReq.result ? { ...createInitialState(), ...getReq.result } : null);
      getReq.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function saveWorkspace(state: FoodwiseWorkspaceState): Promise<void> {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors in localStorage and still persist in IndexedDB
  }
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(state, 'state');
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // IndexedDB unavailable in non-browser tests
  }
}
