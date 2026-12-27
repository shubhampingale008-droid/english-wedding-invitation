import { WEDDING } from '../data/wedding';

export interface StoredPhoto {
  id: string;
  name: string;
  type: string;
  size: number;
  dataUrl: string;
  createdAt: number;
  source: 'local' | 'drive';
  driveFileId?: string;
  remoteUrl?: string;
  downloadUrl?: string;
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
  return trimmed.slice(0, 140) || `Drive request failed (HTTP ${status}).`;
}

function extractDriveId(url?: string): string | undefined {
  if (!url) return undefined;
  const m1 = url.match(/\/d\/([a-zA-Z0-9_-]{10,})/);
  if (m1?.[1]) return m1[1];
  const m2 = url.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (m2?.[1]) return m2[1];
  return undefined;
}

export function getDriveImageUrl(fileId: string, size = 1200): string {
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w${size}`;
}

export function getDriveDownloadUrl(fileId: string): string {
  return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`;
}

interface DriveFileEntry {
  id?: string;
  fileId?: string;
  name?: string;
  mimeType?: string;
  type?: string;
  size?: number;
  createdAt?: number | string;
  url?: string;
  fileUrl?: string;
  thumbnailUrl?: string;
  downloadUrl?: string;
}

export async function listDriveAlbumPhotos(): Promise<{
  photos: StoredPhoto[];
  error?: string;
}> {
  if (!DRIVE_SCRIPT_URL) {
    return { photos: [] };
  }

  try {
    const sep = DRIVE_SCRIPT_URL.includes('?') ? '&' : '?';
    const url = `${DRIVE_SCRIPT_URL}${sep}action=list&folderId=${encodeURIComponent(
      WEDDING.driveFolderId
    )}&_t=${Date.now()}`;

    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
    });

    const rawText = await response.text();
    if (!response.ok) {
      return { photos: [], error: parseAppsScriptError(rawText, response.status) };
    }

    const trimmed = rawText.trim();
    if (!trimmed) {
      return { photos: [] };
    }
    if (/<!doctype html|<html/i.test(trimmed)) {
      return { photos: [], error: parseAppsScriptError(trimmed, response.status) };
    }

    let parsed: {
      ok?: boolean;
      success?: boolean;
      error?: string;
      files?: DriveFileEntry[];
      photos?: DriveFileEntry[];
    };

    try {
      parsed = JSON.parse(trimmed) as {
        ok?: boolean;
        success?: boolean;
        error?: string;
        files?: DriveFileEntry[];
        photos?: DriveFileEntry[];
      };
    } catch {
      return {
        photos: [],
        error: 'Update your Apps Script with doGet() to list shared Drive photos.',
      };
    }

    if (parsed.ok === false || parsed.success === false || parsed.error) {
      return {
        photos: [],
        error: parsed.error || 'Could not load shared Drive album.',
      };
    }

    const rawList = Array.isArray(parsed.files)
      ? parsed.files
      : Array.isArray(parsed.photos)
      ? parsed.photos
      : [];

    const normalized: StoredPhoto[] = [];
    for (const entry of rawList) {
      const fileId = entry.id || entry.fileId || extractDriveId(entry.url || entry.fileUrl);
      const displayUrl =
        entry.thumbnailUrl ||
        entry.url ||
        entry.fileUrl ||
        (fileId ? getDriveImageUrl(fileId, 1200) : '');

      if (!displayUrl) continue;

      const createdRaw = entry.createdAt;
      const createdAt =
        typeof createdRaw === 'number'
          ? createdRaw
          : typeof createdRaw === 'string' && !Number.isNaN(Date.parse(createdRaw))
          ? Date.parse(createdRaw)
          : Date.now();

      normalized.push({
        id: fileId ? `drive-${fileId}` : `drive-${entry.name || Math.random().toString(36).slice(2)}`,
        driveFileId: fileId,
        name: entry.name || 'wedding-photo.jpg',
        type: entry.mimeType || entry.type || 'image/jpeg',
        size: Number(entry.size) || 0,
        dataUrl: displayUrl,
        createdAt,
        source: 'drive',
        remoteUrl: entry.url || entry.fileUrl || (fileId ? getDriveImageUrl(fileId, 1600) : displayUrl),
        downloadUrl:
          entry.downloadUrl || (fileId ? getDriveDownloadUrl(fileId) : entry.url || entry.fileUrl),
      });
    }

    normalized.sort((a, b) => b.createdAt - a.createdAt);
    return { photos: normalized };
  } catch (err) {
    return {
      photos: [],
      error: err instanceof Error ? err.message : 'Unable to reach shared Drive album.',
    };
  }
}

export function mergeAlbumPhotos(localPhotos: StoredPhoto[], drivePhotos: StoredPhoto[]): StoredPhoto[] {
  const seenDriveIds = new Set<string>();
  const seenRemoteUrls = new Set<string>();
  const seenIds = new Set<string>();
  const merged: StoredPhoto[] = [];

  for (const photo of drivePhotos) {
    if (photo.id) seenIds.add(photo.id);
    if (photo.driveFileId) seenDriveIds.add(photo.driveFileId);
    if (photo.remoteUrl) seenRemoteUrls.add(photo.remoteUrl);
    merged.push(photo);
  }

  for (const local of localPhotos) {
    if (local.id && seenIds.has(local.id)) {
      continue;
    }
    const localDriveId = local.driveFileId || extractDriveId(local.remoteUrl);
    if (localDriveId && seenDriveIds.has(localDriveId)) {
      continue;
    }
    if (local.remoteUrl && seenRemoteUrls.has(local.remoteUrl)) {
      continue;
    }
    // If local was already uploaded to Drive with identical file name + size, avoid duplicates
    if (
      local.source === 'drive' &&
      drivePhotos.some((d) => d.name === local.name && (d.size === 0 || d.size === local.size))
    ) {
      continue;
    }
    if (local.id) seenIds.add(local.id);
    merged.push(local);
  }

  merged.sort((a, b) => b.createdAt - a.createdAt);
  return merged;
}

export async function uploadPhotoToDriveIfConfigured(
  file: File,
  dataUrl: string,
  onProgress: (pct: number) => void
): Promise<{
  source: 'drive' | 'local';
  driveFileId?: string;
  remoteUrl?: string;
  downloadUrl?: string;
}> {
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
      name: file.name,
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
  let driveFileId: string | undefined;
  let downloadUrl: string | undefined;

  if (trimmed) {
    let parsed: {
      ok?: boolean;
      success?: boolean;
      error?: string;
      id?: string;
      fileId?: string;
      url?: string;
      fileUrl?: string;
      thumbnailUrl?: string;
      downloadUrl?: string;
    };
    try {
      parsed = JSON.parse(trimmed) as {
        ok?: boolean;
        success?: boolean;
        error?: string;
        id?: string;
        fileId?: string;
        url?: string;
        fileUrl?: string;
        thumbnailUrl?: string;
        downloadUrl?: string;
      };
    } catch {
      throw new Error('Unexpected response from Drive upload script. Please try again.');
    }

    if (parsed.ok === false || parsed.success === false || parsed.error) {
      throw new Error(parsed.error || 'Drive upload script rejected this photo.');
    }

    remoteUrl = parsed.thumbnailUrl || parsed.url || parsed.fileUrl;
    driveFileId = parsed.id || parsed.fileId || extractDriveId(parsed.url || parsed.fileUrl);
    downloadUrl =
      parsed.downloadUrl || (driveFileId ? getDriveDownloadUrl(driveFileId) : parsed.url || parsed.fileUrl);
  }

  onProgress(100);
  return { source: 'drive', driveFileId, remoteUrl, downloadUrl };
}
