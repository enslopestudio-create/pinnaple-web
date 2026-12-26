import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

const COLLECTION_NAME = 'enterpriseCodes';
const CODE_PATTERN = /^entp-[a-z0-9-]+$/;
const LEGACY_CODE_PATTERN = /^[a-zA-Z0-9-]+$/;
const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

export interface EnterpriseCodeRecord {
  code: string;
  label: string;
  notes: string;
  active: boolean;
  createdBy: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export function normalizeEnterpriseCode(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidEnterpriseCodeFormat(code: string): boolean {
  return code.length >= 6 && code.length <= 64 && CODE_PATTERN.test(code);
}

export function generateEnterpriseCodeValue(customSuffix?: string): string {
  const cleanedSuffix = (customSuffix ?? '')
    .trim()
    .toLowerCase()
    .replace(/^entp-/, '')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  if (cleanedSuffix) {
    return `entp-${cleanedSuffix.slice(0, 59)}`;
  }

  const randomBytes = new Uint8Array(12);
  crypto.getRandomValues(randomBytes);
  const chars = Array.from(randomBytes, (byte) => ALPHABET[byte % ALPHABET.length]);
  return `entp-${chars.join('')}`;
}

export interface VerifyCodeResult {
  valid: boolean;
  code?: string;
  label?: string;
  reason?: 'invalid_format' | 'not_found' | 'inactive' | 'error';
}

export async function verifyEnterpriseCode(rawCode: string): Promise<VerifyCodeResult> {
  const trimmed = rawCode.trim();
  const normalized = normalizeEnterpriseCode(trimmed);

  if (trimmed.length < 6 || trimmed.length > 64 || !LEGACY_CODE_PATTERN.test(trimmed)) {
    return { valid: false, reason: 'invalid_format' };
  }

  try {
    let snap = await getDoc(doc(db, COLLECTION_NAME, normalized));
    let matchedCode = normalized;

    // Backwards compatibility if an older uppercase code exists
    if (!snap.exists() && trimmed !== normalized) {
      const legacySnap = await getDoc(doc(db, COLLECTION_NAME, trimmed.toUpperCase()));
      if (legacySnap.exists()) {
        snap = legacySnap;
        matchedCode = trimmed.toUpperCase();
      }
    }

    if (!snap.exists()) {
      return { valid: false, reason: 'not_found' };
    }
    const data = snap.data() as Partial<EnterpriseCodeRecord>;
    if (data.active !== true) {
      return { valid: false, reason: 'inactive' };
    }
    return {
      valid: true,
      code: matchedCode,
      label: typeof data.label === 'string' ? data.label : 'Enterprise Customer',
    };
  } catch (error) {
    console.error('Enterprise code verification error:', error);
    return { valid: false, reason: 'error' };
  }
}

export async function listEnterpriseCodes(maxCount = 100): Promise<EnterpriseCodeRecord[]> {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      orderBy('createdAt', 'desc'),
      limit(maxCount)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Partial<EnterpriseCodeRecord>;
      return {
        code: typeof data.code === 'string' ? data.code : d.id,
        label: typeof data.label === 'string' ? data.label : '',
        notes: typeof data.notes === 'string' ? data.notes : '',
        active: Boolean(data.active),
        createdBy: typeof data.createdBy === 'string' ? data.createdBy : '',
        createdAt: data.createdAt ?? null,
        updatedAt: data.updatedAt ?? null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
  }
}

export async function createEnterpriseCode(params: {
  customSuffix?: string;
  label: string;
  notes?: string;
}): Promise<EnterpriseCodeRecord> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Connect the verified administrator account first to save codes.');
  }

  const label = params.label.trim().slice(0, 100);
  if (!label) {
    throw new Error('Customer label is required.');
  }

  const notes = (params.notes ?? '').trim().slice(0, 300);
  const code = generateEnterpriseCodeValue(params.customSuffix);

  if (!isValidEnterpriseCodeFormat(code)) {
    throw new Error('Code must follow entp-<code> format (at least 6 characters, lowercase letters, numbers, or hyphens).');
  }

  const docPath = `${COLLECTION_NAME}/${code}`;
  try {
    const existingSnap = await getDoc(doc(db, COLLECTION_NAME, code));
    if (existingSnap.exists()) {
      throw new Error('That Enterprise code already exists. Please choose another code.');
    }

    await setDoc(doc(db, COLLECTION_NAME, code), {
      code,
      label,
      notes,
      active: true,
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      code,
      label,
      notes,
      active: true,
      createdBy: uid,
      createdAt: null,
      updatedAt: null,
    };
  } catch (error) {
    if (error instanceof Error && error.message.includes('already exists')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function setEnterpriseCodeActive(code: string, active: boolean): Promise<void> {
  const trimmed = code.trim();
  const docPath = `${COLLECTION_NAME}/${trimmed}`;
  try {
    await updateDoc(doc(db, COLLECTION_NAME, trimmed), {
      active,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteEnterpriseCode(code: string): Promise<void> {
  const trimmed = code.trim();
  const docPath = `${COLLECTION_NAME}/${trimmed}`;
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, trimmed));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
