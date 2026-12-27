import { WEDDING } from '../data/wedding';

export interface StoredPhoto {
  id: string;
  name: string;
  type: string;
  size: number;
  dataUrl: string;
  createdAt: number;
  source: 'local' | 'drive';
  remoteUrl?: string;
}

const DB_NAME = 'rutuja_aditya_album_db';
const DB_VERSION = 1;
const STORE_NAME = 'photos';

export const DRIVE_SCRIPT_URL = (
  (import.meta.env.VITE_DRIVE_SCRIPT_URL as string | undefined) || ''
).trim();

function openAlbumDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this browser.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open photo album database.'));
  });
}

export async function listAlbumPhotos(): Promise<StoredPhoto[]> {
  try {
    const db = await openAlbumDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const rows = (req.result as StoredPhoto[]) || [];
        rows.sort((a, b) => b.createdAt - a.createdAt);
        resolve(rows);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveAlbumPhoto(photo: StoredPhoto): Promise<void> {
  const db = await openAlbumDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(photo);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteAlbumPhoto(id: string): Promise<void> {
  const db = await openAlbumDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.readAsDataURL(file);
  });
}

function parseAppsScriptError(rawText: string, status: number): string {
  const trimmed = rawText.trim();
  if (/<!doctype html|<html/i.test(trimmed)) {
    const titleMatch = trimmed.match(/<title[^>]*>([^<]+)<\/title>/i);
    if (titleMatch?.[1]) {
      return `Drive script returned an HTML page (${titleMatch[1].trim()}). Check Apps Script deployment access.`;
    }
    return `Drive script returned an HTML error page (HTTP ${status}). Verify Web App access is set to Anyone.`;
  }
  return trimmed.slice(0, 140) || `Drive upload failed (HTTP ${status}).`;
}

export async function uploadPhotoToDriveIfConfigured(
  file: File,
  dataUrl: string,
  onProgress: (pct: number) => void
): Promise<{ source: 'drive' | 'local'; remoteUrl?: string }> {
  if (!DRIVE_SCRIPT_URL) {
    onProgress(35);
    await new Promise((r) => setTimeout(r, 140));
    onProgress(75);
    await new Promise((r) => setTimeout(r, 160));
    onProgress(100);
    return { source: 'local' };
  }

  onProgress(20);
  const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;

  const response = await fetch(DRIVE_SCRIPT_URL, {
    method: 'POST',
    redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      folderId: WEDDING.driveFolderId,
      fileName: file.name,
      mimeType: file.type || 'image/jpeg',
      base64,
    }),
  });

  onProgress(78);

  const rawText = await response.text();

  if (!response.ok) {
    throw new Error(parseAppsScriptError(rawText, response.status));
  }

  const trimmed = rawText.trim();
  if (trimmed && /<!doctype html|<html/i.test(trimmed)) {
    throw new Error(parseAppsScriptError(trimmed, response.status));
  }

  let remoteUrl: string | undefined;
  if (trimmed) {
    let parsed: { ok?: boolean; success?: boolean; error?: string; url?: string; fileUrl?: string } | null = null;
    try {
      parsed = JSON.parse(trimmed) as {
        ok?: boolean;
        success?: boolean;
        error?: string;
        url?: string;
        fileUrl?: string;
      };
    } catch {
      throw new Error('Unexpected response from Drive upload script. Please try again.');
    }

    if (parsed.ok === false || parsed.success === false || parsed.error) {
      throw new Error(parsed.error || 'Drive upload script rejected this photo.');
    }
    remoteUrl = parsed.url || parsed.fileUrl;
  }

  onProgress(100);
  return { source: 'drive', remoteUrl };
}
