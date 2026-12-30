import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import type { TimelineItem } from '../types';

export async function importTimelineToFirestore(
  items: TimelineItem[],
  onProgress?: (current: number, total: number, title: string) => void
): Promise<{ imported: number; errors: Array<{ id: string | number; error: string }> }> {
  let imported = 0;
  const errors: Array<{ id: string | number; error: string }> = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    onProgress?.(i + 1, items.length, item.title);

    try {
      const payload: Record<string, unknown> = {
        date: item.date,
        title: item.title,
        shortDescription: item.shortDescription ?? '',
        fullStory: item.fullStory ?? '',
        updatedAt: serverTimestamp(),
      };

      if (item.imageUrl) payload.imageUrl = item.imageUrl;
      if (item.videoUrl) payload.videoUrl = item.videoUrl;

      await setDoc(doc(db, 'items', String(item.id)), payload, { merge: true });
      imported++;
    } catch (err) {
      errors.push({
        id: item.id,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  return { imported, errors };
}