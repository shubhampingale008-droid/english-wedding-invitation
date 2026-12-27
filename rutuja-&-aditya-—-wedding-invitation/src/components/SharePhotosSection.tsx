import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Download,
  Images,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { ART, WEDDING } from '../data/wedding';
import { useReveal } from '../hooks/useReveal';
import {
  DRIVE_SCRIPT_URL,
  deleteAlbumPhoto,
  fileToDataUrl,
  getDriveImageUrl,
  listAlbumPhotos,
  listDriveAlbumPhotos,
  mergeAlbumPhotos,
  saveAlbumPhoto,
  uploadPhotoToDriveIfConfigured,
  type StoredPhoto,
} from '../lib/albumDb';

interface UploadItem {
  id: string;
  name: string;
  progress: number;
  status: 'uploading' | 'done' | 'error';
  errorText?: string;
}

export function SharePhotosSection() {
  const { ref, visible } = useReveal(0.16);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [photos, setPhotos] = useState<StoredPhoto[]>([]);
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [albumOpen, setAlbumOpen] = useState(false);
  const [viewingPhoto, setViewingPhoto] = useState<StoredPhoto | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const refreshPhotos = useCallback(async () => {
    setIsSyncing(true);
    setSyncError(null);

    try {
      const [localItems, driveResult] = await Promise.all([
        listAlbumPhotos(),
        listDriveAlbumPhotos(),
      ]);

      if (driveResult.error) {
        setSyncError(driveResult.error);
      }

      setPhotos(mergeAlbumPhotos(localItems, driveResult.photos));
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    void refreshPhotos();
  }, [refreshPhotos]);

  useEffect(() => {
    if (!albumOpen && !viewingPhoto) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (viewingPhoto) setViewingPhoto(null);
        else setAlbumOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [albumOpen, viewingPhoto]);

  const handleOpenAlbum = () => {
    setAlbumOpen(true);
    if (DRIVE_SCRIPT_URL) {
      void refreshPhotos();
    }
  };

  const handleFiles = async (fileList: FileList | File[]) => {
    const selected = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (selected.length === 0) return;

    for (const file of selected) {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setUploads((prev) => [{ id, name: file.name, progress: 5, status: 'uploading' }, ...prev]);

      try {
        const dataUrl = await fileToDataUrl(file);
        const result = await uploadPhotoToDriveIfConfigured(file, dataUrl, (pct) => {
          setUploads((prev) =>
            prev.map((item) => (item.id === id ? { ...item, progress: pct } : item))
          );
        });

        const stored: StoredPhoto = {
          id: result.driveFileId ? `drive-${result.driveFileId}` : id,
          driveFileId: result.driveFileId,
          name: file.name,
          type: file.type || 'image/jpeg',
          size: file.size,
          dataUrl,
          createdAt: Date.now(),
          source: result.source,
          remoteUrl: result.remoteUrl,
          downloadUrl: result.downloadUrl,
        };

        await saveAlbumPhoto(stored);
        setPhotos((prev) => mergeAlbumPhotos([stored, ...prev], []));
        setUploads((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, progress: 100, status: 'done' } : item
          )
        );
      } catch (err) {
        setUploads((prev) =>
          prev.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status: 'error',
                  errorText: err instanceof Error ? err.message : 'Could not upload photo to Drive.',
                }
              : item
          )
        );
      }
    }
  };

  const handleDelete = async (photo: StoredPhoto) => {
    await deleteAlbumPhoto(photo.id);
    setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
    if (viewingPhoto?.id === photo.id) {
      setViewingPhoto(null);
    }
  };

  const handleDownload = (photo: StoredPhoto) => {
    const a = document.createElement('a');
    a.href = photo.downloadUrl || photo.dataUrl || photo.remoteUrl || '';
    a.download = photo.name || 'wedding-photo.jpg';
    if (photo.source === 'drive' && !photo.dataUrl.startsWith('data:')) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const getFullViewUrl = (photo: StoredPhoto) => {
    if (photo.dataUrl.startsWith('data:')) return photo.dataUrl;
    if (photo.remoteUrl && photo.remoteUrl.includes('lh3.googleusercontent.com')) {
      return photo.remoteUrl.replace(/=w\d+$/, '=w2000');
    }
    if (photo.driveFileId) return getDriveImageUrl(photo.driveFileId, 1600);
    return photo.remoteUrl || photo.dataUrl;
  };

  return (
    <section
      id="share-photos"
      ref={ref}
      className="relative w-full min-h-[100dvh] paper-surface flex flex-col items-center justify-center overflow-hidden px-5 sm:px-8 pt-[17vh] pb-[21vh] sm:pt-[21vh] sm:pb-[24vh]"
    >
      {/* Top-left rose cluster */}
      <img
        src={ART.floralTlRose}
        alt=""
        aria-hidden="true"
        className={`art-blend absolute top-0 left-0 h-auto w-auto max-h-[14vh] sm:max-h-[19vh] lg:max-h-[22vh] max-w-[48vw] reveal-art-down ${
          visible ? 'is-visible' : ''
        }`}
      />

      {/* Top-right rose cluster */}
      <img
        src={ART.floralTrRose}
        alt=""
        aria-hidden="true"
        className={`art-blend absolute top-0 right-0 h-auto w-auto max-h-[14vh] sm:max-h-[19vh] lg:max-h-[22vh] max-w-[48vw] reveal-art-down ${
          visible ? 'is-visible' : ''
        }`}
      />

      {/* Bottom 3 pink lotuses */}
      <img
        src={ART.lotusesBottom}
        alt=""
        aria-hidden="true"
        className={`art-blend absolute bottom-0 left-1/2 -translate-x-1/2 h-auto w-auto max-h-[17vh] sm:max-h-[20vh] max-w-[92vw] reveal-art-up ${
          visible ? 'is-visible' : ''
        }`}
      />

      <div
        className={`relative z-10 w-full max-w-[560px] mx-auto text-center reveal-item ${
          visible ? 'is-visible' : ''
        }`}
      >
        <p className="font-serif-body uppercase tracking-[0.2em] text-[12px] sm:text-[13px] text-[#73561f] font-medium mb-2.5">
          For Rutuja &amp; Aditya
        </p>

        <h2 className="font-display font-bold text-[28px] sm:text-[36px] leading-[1.2] text-[#2f301e] mb-3 text-balance">
          Clicked a lovely moment of the couple?
        </h2>

        <p className="font-serif-body italic text-[18px] sm:text-[20px] leading-[1.45] text-[#433f2b] max-w-[400px] mx-auto mb-7">
          Add it to their wedding album
        </p>

        {/* Drop Zone & Picker */}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => {
            if (e.target.files) {
              void handleFiles(e.target.files);
              e.target.value = '';
            }
          }}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files) {
              void handleFiles(e.dataTransfer.files);
            }
          }}
          className={`w-full rounded-lg border border-dashed px-6 py-9 sm:py-10 flex flex-col items-center justify-center gap-2 transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#73561f] ${
            isDragging
              ? 'bg-[#ede0c0]/70 border-[#73561f]'
              : 'bg-[#fcf8ee] hover:bg-[#f6eedb] border-[#b08d47]'
          }`}
        >
          <Camera className="w-7 h-7 text-[#73561f] mb-1" strokeWidth={1.6} />
          <span className="font-serif-body text-[18px] sm:text-[19px] font-medium text-[#2f301e]">
            Tap to upload your photos
          </span>
          <span className="font-serif-body italic text-[14px] sm:text-[15px] text-[#574e36]">
            or drop them here
          </span>
        </button>

        {/* Per-Photo Upload Progress List */}
        {uploads.length > 0 && (
          <div className="mt-4 space-y-2 text-left max-h-[200px] overflow-y-auto pr-1">
            {uploads.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="px-3.5 py-2.5 rounded-md bg-[#f6eedb] border border-[#b08d47]/55"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-serif-body text-[15px] text-[#2f301e] truncate">
                    {item.name}
                  </span>
                  {item.status === 'done' ? (
                    <CheckCircle2
                      className="w-4 h-4 text-[#2e6b3e] shrink-0"
                      aria-label="Uploaded"
                    />
                  ) : item.status === 'error' ? (
                    <span className="font-serif-body text-[13px] font-medium text-[#8b2c2c] shrink-0">
                      Error
                    </span>
                  ) : (
                    <span className="font-serif-body text-[13px] text-[#684d1a] tabular-nums shrink-0">
                      {item.progress}%
                    </span>
                  )}
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#e4d5b3] overflow-hidden">
                  <div
                    className={`h-full transition-all duration-200 ${
                      item.status === 'done'
                        ? 'bg-[#2e6b3e]'
                        : item.status === 'error'
                        ? 'bg-[#8b2c2c]'
                        : 'bg-[#73561f]'
                    }`}
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
                {item.status === 'error' && item.errorText && (
                  <p role="alert" className="mt-1.5 font-serif-body text-[13.5px] leading-snug text-[#8b2c2c]">
                    {item.errorText}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Album Viewer Button (no external Google Drive link button) */}
        <div className="mt-5 flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={handleOpenAlbum}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[42px] rounded-full bg-[#f6eedb] hover:bg-[#ede0c0] border border-[#9e7d3b] text-[#3a2c15] font-serif-body text-[16px] font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#73561f]"
          >
            <Images className="w-4 h-4 text-[#73561f] shrink-0" strokeWidth={1.8} />
            <span>View album ({photos.length})</span>
          </button>

          {!DRIVE_SCRIPT_URL && (
            <p className="font-serif-body italic text-[13.5px] text-[#574e36]">
              Saved in this browser until Drive upload script is connected
            </p>
          )}
        </div>

        {/* Final Footer Credit inside centered safe zone */}
        <footer className="mt-10 sm:mt-12 pt-5 border-t border-[#b08d47]/35 text-center">
          <p className="font-serif-body text-[16px] sm:text-[17px] tracking-[0.04em] text-[#574e36]">
            Rutuja &amp; Aditya · {WEDDING.shortDate}
          </p>
          <p className="font-serif-body italic text-[14px] sm:text-[15px] text-[#574e36] mt-1">
            Created by: {WEDDING.creditName}
          </p>
        </footer>
      </div>

      {/* In-Page Album Modal */}
      {albumOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Wedding photo album"
          onClick={() => setAlbumOpen(false)}
          className="fixed inset-0 z-50 bg-[#2f301e]/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[780px] max-h-[84dvh] bg-[#fbf5e5] border border-[#b08d47] rounded-lg shadow-[0_24px_60px_-14px_rgba(0,0,0,0.45)] flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#b08d47]/40">
              <h3 className="font-display text-[20px] sm:text-[24px] text-[#2f301e] tabular-nums">
                Shared Album ({photos.length})
              </h3>
              <div className="flex items-center gap-2">
                {DRIVE_SCRIPT_URL && (
                  <button
                    type="button"
                    onClick={() => void refreshPhotos()}
                    disabled={isSyncing}
                    aria-label="Refresh shared album"
                    title="Refresh shared album"
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#f6eedb] hover:bg-[#ede0c0] border border-[#b08d47] text-[#684d1a] cursor-pointer transition-colors disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`}
                      strokeWidth={1.8}
                    />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setAlbumOpen(false)}
                  aria-label="Close album"
                  className="w-10 h-10 rounded-full bg-[#f6eedb] hover:bg-[#ede0c0] border border-[#b08d47] text-[#2f301e] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" strokeWidth={1.8} />
                </button>
              </div>
            </div>

            {syncError && (
              <div className="px-5 py-2.5 bg-[#f6eedb] border-b border-[#b08d47]/35">
                <p role="alert" className="font-serif-body text-[14px] text-[#8b2c2c]">
                  {syncError}
                </p>
              </div>
            )}

            <div className="p-5 overflow-y-auto flex-1">
              {isSyncing && photos.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="font-serif-body italic text-[18px] text-[#574e36]">
                    Loading shared wedding photos…
                  </p>
                </div>
              ) : photos.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="font-serif-body italic text-[18px] text-[#574e36]">
                    No photos uploaded yet. Tap above to add your first memory.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                  {photos.map((photo) => (
                    <div
                      key={photo.id}
                      className="group relative rounded-md overflow-hidden border border-[#b08d47]/50 bg-[#f6eedb] aspect-square"
                    >
                      <button
                        type="button"
                        onClick={() => setViewingPhoto(photo)}
                        aria-label={`Open ${photo.name}`}
                        className="w-full h-full cursor-pointer"
                      >
                        <img
                          src={photo.dataUrl}
                          alt={photo.name}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>
                      {photo.source === 'local' && (
                        <button
                          type="button"
                          onClick={() => void handleDelete(photo)}
                          aria-label={`Delete ${photo.name}`}
                          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-[#fbf5e5]/92 hover:bg-[#ede0c0] border border-[#b08d47]/70 text-[#8b2c2c] flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.8} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Full-Size Uploaded Photo Viewer */}
      {viewingPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={viewingPhoto.name}
          onClick={() => setViewingPhoto(null)}
          className="fixed inset-0 z-[60] bg-[#2f301e]/90 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="fixed top-4 right-4 sm:top-6 sm:right-6 flex items-center gap-2 z-[70]"
          >
            <button
              type="button"
              onClick={() => handleDownload(viewingPhoto)}
              aria-label="Download photo"
              className="inline-flex items-center gap-1.5 px-4 h-11 rounded-full bg-[#f6eedb] hover:bg-[#ede0c0] border border-[#b08d47] text-[#2f301e] font-serif-body text-[15px] cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4" strokeWidth={1.8} />
              <span>Download</span>
            </button>
            <button
              type="button"
              onClick={() => setViewingPhoto(null)}
              aria-label="Close photo"
              className="w-11 h-11 rounded-full bg-[#f6eedb] hover:bg-[#ede0c0] border border-[#b08d47] text-[#2f301e] flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" strokeWidth={1.8} />
            </button>
          </div>

          <img
            src={getFullViewUrl(viewingPhoto)}
            alt={viewingPhoto.name}
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
            className="max-w-[92vw] max-h-[82dvh] w-auto h-auto rounded-lg object-contain border border-[#b08d47]/65 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.55)]"
          />
        </div>
      )}
    </section>
  );
}
