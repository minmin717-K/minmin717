import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { StoryItem } from '../types/story';

const MAX_CONTENT_LENGTH = 5000;
const MAX_LOCATION_LENGTH = 120;
const MAX_PHOTOS_COUNT = 10;
const MAX_PHOTO_ENTRY_LENGTH = 340000;

export function sanitizeStoryId(rawId: string): string {
  const cleaned = rawId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  return cleaned || `story-${Date.now()}`;
}

function sanitizeDate(rawDate: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) return rawDate;
  return new Date().toISOString().slice(0, 10);
}

function sanitizePhotos(photos: string[]): string[] {
  return photos
    .filter((p) => typeof p === 'string' && p.trim().length > 0 && p.length <= MAX_PHOTO_ENTRY_LENGTH)
    .slice(0, MAX_PHOTOS_COUNT);
}

function toIsoTimestamp(val: unknown, fallbackDate: string): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string' && val) return val;
  return `${fallbackDate}T12:00:00.000Z`;
}

export function subscribeUserStories(
  uid: string,
  onStories: (stories: StoryItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}/stories`;
  const storiesQuery = query(
    collection(db, 'users', uid, 'stories'),
    where('ownerId', '==', uid),
    limit(200)
  );

  return onSnapshot(
    storiesQuery,
    (snapshot) => {
      const items: StoryItem[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data({ serverTimestamps: 'estimate' });
        const date = typeof data.date === 'string' ? data.date : new Date().toISOString().slice(0, 10);
        const loc = typeof data.location === 'string' ? data.location.trim() : '';
        return {
          id: typeof data.id === 'string' ? data.id : docSnap.id,
          date,
          content: typeof data.content === 'string' ? data.content : '',
          location: loc || undefined,
          photos: Array.isArray(data.photos)
            ? data.photos.filter((p): p is string => typeof p === 'string')
            : [],
          createdAt: toIsoTimestamp(data.createdAt, date),
        };
      });
      items.sort((a, b) => a.date.localeCompare(b.date));
      onStories(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function createCloudStory(uid: string, story: StoryItem): Promise<void> {
  const safeId = sanitizeStoryId(story.id);
  const path = `users/${uid}/stories/${safeId}`;
  const payload = {
    id: safeId,
    ownerId: uid,
    date: sanitizeDate(story.date),
    content: story.content.slice(0, MAX_CONTENT_LENGTH),
    location: (story.location ?? '').slice(0, MAX_LOCATION_LENGTH),
    photos: sanitizePhotos(story.photos),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'users', uid, 'stories', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCloudStory(uid: string, story: StoryItem): Promise<void> {
  const safeId = sanitizeStoryId(story.id);
  const path = `users/${uid}/stories/${safeId}`;
  const payload = {
    date: sanitizeDate(story.date),
    content: story.content.slice(0, MAX_CONTENT_LENGTH),
    location: (story.location ?? '').slice(0, MAX_LOCATION_LENGTH),
    photos: sanitizePhotos(story.photos),
    updatedAt: serverTimestamp(),
  };

  try {
    await updateDoc(doc(db, 'users', uid, 'stories', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudStory(uid: string, storyId: string): Promise<void> {
  const safeId = sanitizeStoryId(storyId);
  const path = `users/${uid}/stories/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'stories', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteStoriesBatchFromCloud(
  uid: string,
  storyIds: string[]
): Promise<void> {
  if (storyIds.length === 0) return;
  const path = `users/${uid}/stories`;
  try {
    for (let i = 0; i < storyIds.length; i += 40) {
      const chunk = storyIds.slice(i, i + 40);
      const batch = writeBatch(db);
      for (const id of chunk) {
        const safeId = sanitizeStoryId(id);
        batch.delete(doc(db, 'users', uid, 'stories', safeId));
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncStoriesBatchToCloud(
  uid: string,
  storiesToWrite: StoryItem[],
  mode: 'merge' | 'replace'
): Promise<void> {
  const path = `users/${uid}/stories`;
  try {
    const existingSnap = await getDocs(
      query(collection(db, 'users', uid, 'stories'), where('ownerId', '==', uid), limit(200))
    );
    const existingIds = new Set(existingSnap.docs.map((d) => d.id));

    if (mode === 'replace' && existingSnap.docs.length > 0) {
      const deleteBatch = writeBatch(db);
      existingSnap.docs.forEach((d) => deleteBatch.delete(d.ref));
      await deleteBatch.commit();
      existingIds.clear();
    }

    // Write in chunks of 40 operations
    for (let i = 0; i < storiesToWrite.length; i += 40) {
      const chunk = storiesToWrite.slice(i, i + 40);
      const batch = writeBatch(db);

      for (const story of chunk) {
        const safeId = sanitizeStoryId(story.id);
        const photos = sanitizePhotos(story.photos);
        const content = story.content.slice(0, MAX_CONTENT_LENGTH);
        if (!content && photos.length === 0) continue;

        const docRef = doc(db, 'users', uid, 'stories', safeId);
        if (existingIds.has(safeId)) {
          batch.update(docRef, {
            date: sanitizeDate(story.date),
            content,
            location: (story.location ?? '').slice(0, MAX_LOCATION_LENGTH),
            photos,
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(docRef, {
            id: safeId,
            ownerId: uid,
            date: sanitizeDate(story.date),
            content,
            location: (story.location ?? '').slice(0, MAX_LOCATION_LENGTH),
            photos,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          existingIds.add(safeId);
        }
      }

      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
