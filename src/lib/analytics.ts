import {
  collection,
  doc,
  getCountFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

export type AnalyticsEventType =
  | 'page_view'
  | 'download_standard'
  | 'download_enterprise'
  | 'download_modder'
  | 'enterprise_unlock';

export type TrackablePage = '/' | '/what-is-javator' | '/documentation' | '/modder' | '/enterprise';

export interface AnalyticsEventRecord {
  id: string;
  eventType: AnalyticsEventType;
  page: TrackablePage;
  createdAt: Timestamp | null;
}

export interface AnalyticsSummary {
  pageViews: number;
  standardDownloads: number;
  enterpriseDownloads: number;
  modderDownloads: number;
  enterpriseUnlocks: number;
}

const COLLECTION_NAME = 'analyticsEvents';

function generateEventId(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `evt_${Date.now()}_${hex}`;
}

export async function trackEvent(
  eventType: AnalyticsEventType,
  page: TrackablePage
): Promise<void> {
  const eventId = generateEventId();
  const path = `${COLLECTION_NAME}/${eventId}`;
  try {
    await setDoc(doc(db, COLLECTION_NAME, eventId), {
      eventType,
      page,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    // Analytics must never crash public user journeys
    console.warn('Analytics event skipped:', error instanceof Error ? error.message : String(error));
    void path;
  }
}

export function trackPageViewOncePerSession(page: TrackablePage): void {
  const storageKey = `pv_recorded_${page}`;
  try {
    if (window.sessionStorage.getItem(storageKey) === '1') {
      return;
    }
    window.sessionStorage.setItem(storageKey, '1');
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
  void trackEvent('page_view', page);
}

export async function fetchAnalyticsSummary(): Promise<AnalyticsSummary> {
  const colRef = collection(db, COLLECTION_NAME);
  try {
    const [viewsSnap, standardSnap, enterpriseSnap, modderSnap, unlocksSnap] = await Promise.all([
      getCountFromServer(query(colRef, where('eventType', '==', 'page_view'))),
      getCountFromServer(query(colRef, where('eventType', '==', 'download_standard'))),
      getCountFromServer(query(colRef, where('eventType', '==', 'download_enterprise'))),
      getCountFromServer(query(colRef, where('eventType', '==', 'download_modder'))),
      getCountFromServer(query(colRef, where('eventType', '==', 'enterprise_unlock'))),
    ]);

    return {
      pageViews: viewsSnap.data().count,
      standardDownloads: standardSnap.data().count,
      enterpriseDownloads: enterpriseSnap.data().count,
      modderDownloads: modderSnap.data().count,
      enterpriseUnlocks: unlocksSnap.data().count,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
  }
}

export async function fetchRecentEvents(maxCount = 40): Promise<AnalyticsEventRecord[]> {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      orderBy('createdAt', 'desc'),
      limit(maxCount)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as {
        eventType: AnalyticsEventType;
        page: TrackablePage;
        createdAt?: Timestamp;
      };
      return {
        id: d.id,
        eventType: data.eventType,
        page: data.page,
        createdAt: data.createdAt ?? null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
  }
}
