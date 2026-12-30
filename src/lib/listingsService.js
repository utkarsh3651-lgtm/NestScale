import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage, isFirebaseConfigured } from './firebase';
import { SEED_LISTINGS, SEED_SEEKERS } from '../data/seedListings';

const LOCAL_LISTINGS_KEY = 'hydstay_listings_v1';
const LOCAL_SEEKERS_KEY = 'hydstay_seekers_v1';
const THIRTY_DAYS_MS = 30 * 86400000;

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export async function fetchListings() {
  if (isFirebaseConfigured && db) {
    const q = query(
      collection(db, 'listings'),
      where('status', 'in', ['active', 'sold_out']),
      orderBy('createdAt', 'desc'),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return readLocal(LOCAL_LISTINGS_KEY, SEED_LISTINGS);
}

export async function fetchSeekers() {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'seekers'), orderBy('createdAt', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return readLocal(LOCAL_SEEKERS_KEY, SEED_SEEKERS);
}

export async function uploadCompressedMedia({ listingKey, compressedPhotos, videoFile }) {
  // Keep Spark-plan Firestore fallback safely under Firestore's 1 MiB document size limit
  // even when a user uploads all 6 photos without Blaze Cloud Storage.
  const MAX_DOC_MEDIA_BYTES = 820_000;
  const [cover, ...extras] = compressedPhotos;
  let usedBytes = 0;

  let coverThumbUrl = '';
  if (cover?.thumbDataUrl && cover.thumbDataUrl.length <= 120_000) {
    coverThumbUrl = cover.thumbDataUrl;
    usedBytes += coverThumbUrl.length;
  }

  let coverPhotoUrl = '';
  if (cover?.fullDataUrl && usedBytes + cover.fullDataUrl.length <= 500_000) {
    coverPhotoUrl = cover.fullDataUrl;
    usedBytes += coverPhotoUrl.length;
  } else if (coverThumbUrl) {
    coverPhotoUrl = coverThumbUrl;
  }

  const extraPhotoUrls = [];
  for (const p of extras) {
    if (p.fullDataUrl && usedBytes + p.fullDataUrl.length <= MAX_DOC_MEDIA_BYTES) {
      extraPhotoUrls.push(p.fullDataUrl);
      usedBytes += p.fullDataUrl.length;
    } else if (p.thumbDataUrl && usedBytes + p.thumbDataUrl.length <= MAX_DOC_MEDIA_BYTES) {
      extraPhotoUrls.push(p.thumbDataUrl);
      usedBytes += p.thumbDataUrl.length;
    }
  }

  const fallbackMedia = {
    coverPhotoUrl,
    coverThumbUrl,
    extraPhotoUrls,
    videoUrl: '',
  };

  if (!isFirebaseConfigured || !storage) {
    return fallbackMedia;
  }

  try {
    let coverPhotoUrl = '';
    let coverThumbUrl = '';
    const extraPhotoUrls = [];

    for (let i = 0; i < compressedPhotos.length; i++) {
      const item = compressedPhotos[i];
      const fullRef = ref(storage, `listings/${listingKey}/photo_${i}.webp`);
      await uploadBytes(fullRef, item.fullBlob, {
        contentType: 'image/webp',
        cacheControl: 'public,max-age=31536000,immutable',
      });
      const fullUrl = await getDownloadURL(fullRef);

      if (i === 0) {
        const thumbRef = ref(storage, `listings/${listingKey}/thumb_0.webp`);
        await uploadBytes(thumbRef, item.thumbBlob, {
          contentType: 'image/webp',
          cacheControl: 'public,max-age=31536000,immutable',
        });
        coverPhotoUrl = fullUrl;
        coverThumbUrl = await getDownloadURL(thumbRef);
      } else {
        extraPhotoUrls.push(fullUrl);
      }
    }

    let videoUrl = '';
    if (videoFile) {
      const vRef = ref(storage, `listings/${listingKey}/walkthrough.mp4`);
      await uploadBytes(vRef, videoFile, {
        contentType: videoFile.type || 'video/mp4',
        cacheControl: 'public,max-age=31536000,immutable',
      });
      videoUrl = await getDownloadURL(vRef);
    }

    return { coverPhotoUrl, coverThumbUrl, extraPhotoUrls, videoUrl };
  } catch {
    // Graceful Spark-plan fallback when Cloud Storage bucket isn't provisioned yet:
    // store compressed WebP thumbnail/data URLs so posting never breaks.
    return fallbackMedia;
  }
}

export async function createListing(listingData) {
  const now = Date.now();
  const payload = {
    ...listingData,
    status: 'active',
    createdAt: now,
    lastConfirmedAt: now,
    nextPingAt: now + THIRTY_DAYS_MS,
    expiresAt: now + THIRTY_DAYS_MS,
    soldOutAt: null,
    reportCount: 0,
  };

  if (isFirebaseConfigured && db) {
    const docRef = await addDoc(collection(db, 'listings'), payload);
    return { id: docRef.id, ...payload };
  }

  const created = { id: `hyd-${now}`, ...payload };
  const current = readLocal(LOCAL_LISTINGS_KEY, SEED_LISTINGS);
  writeLocal(LOCAL_LISTINGS_KEY, [created, ...current]);
  return created;
}

export async function createSeeker(seekerData) {
  const payload = { ...seekerData, createdAt: Date.now() };
  if (isFirebaseConfigured && db) {
    const docRef = await addDoc(collection(db, 'seekers'), payload);
    return { id: docRef.id, ...payload };
  }
  const created = { id: `seek-${Date.now()}`, ...payload };
  const current = readLocal(LOCAL_SEEKERS_KEY, SEED_SEEKERS);
  writeLocal(LOCAL_SEEKERS_KEY, [created, ...current]);
  return created;
}

export async function markListingSoldOut(listingId) {
  const now = Date.now();
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'listings', listingId), {
      status: 'sold_out',
      soldOutAt: now,
    });
    return;
  }
  const current = readLocal(LOCAL_LISTINGS_KEY, SEED_LISTINGS);
  writeLocal(
    LOCAL_LISTINGS_KEY,
    current.map((l) => (l.id === listingId ? { ...l, status: 'sold_out', soldOutAt: now } : l))
  );
}

export async function renewListingAvailability(listingId) {
  const now = Date.now();
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'listings', listingId), {
      status: 'active',
      lastConfirmedAt: now,
      nextPingAt: now + THIRTY_DAYS_MS,
      expiresAt: now + THIRTY_DAYS_MS,
      soldOutAt: null,
    });
    return;
  }
  const current = readLocal(LOCAL_LISTINGS_KEY, SEED_LISTINGS);
  writeLocal(
    LOCAL_LISTINGS_KEY,
    current.map((l) =>
      l.id === listingId
        ? {
            ...l,
            status: 'active',
            lastConfirmedAt: now,
            nextPingAt: now + THIRTY_DAYS_MS,
            expiresAt: now + THIRTY_DAYS_MS,
            soldOutAt: null,
          }
        : l
    )
  );
}

/**
 * Selective cleanup rule:
 * When a listing is deleted, delete ALL extra photos and ALL videos from Storage,
 * while RETAINING the single main cover photo (and its tiny thumbnail).
 */
export async function deleteListingKeepingCover(listing) {
  if (isFirebaseConfigured && storage) {
    const urlsToDelete = [...(listing.extraPhotoUrls || [])];
    if (listing.videoUrl) urlsToDelete.push(listing.videoUrl);

    await Promise.allSettled(
      urlsToDelete.map(async (url) => {
        try {
          await deleteObject(ref(storage, url));
        } catch {
          // Ignore if already deleted or external URL
        }
      })
    );
  }

  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'listings', listing.id), {
      status: 'deleted',
      extraPhotoUrls: [],
      videoUrl: '',
      deletedAt: Date.now(),
    });
    return;
  }

  const current = readLocal(LOCAL_LISTINGS_KEY, SEED_LISTINGS);
  writeLocal(
    LOCAL_LISTINGS_KEY,
    current.map((l) =>
      l.id === listing.id
        ? {
            ...l,
            status: 'deleted',
            extraPhotoUrls: [],
            videoUrl: '',
            deletedAt: Date.now(),
          }
        : l
    )
  );
}

export async function reportListing(listingId) {
  if (isFirebaseConfigured && db) {
    await addDoc(collection(db, 'reports'), { listingId, createdAt: Date.now() });
    return;
  }
  const current = readLocal(LOCAL_LISTINGS_KEY, SEED_LISTINGS);
  writeLocal(
    LOCAL_LISTINGS_KEY,
    current.map((l) =>
      l.id === listingId ? { ...l, reportCount: (l.reportCount || 0) + 1 } : l
    )
  );
}
