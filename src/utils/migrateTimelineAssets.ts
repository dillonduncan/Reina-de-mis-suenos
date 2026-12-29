import { TimelineData } from '../data/TimeLineData';
import type { TimelineItem } from '../types';
import { uploadLocalAssetToCloudinary } from '../services/mediaService';

export interface MigrationReport {
  items: TimelineItem[];
  uploadedImages: number;
  uploadedVideos: number;
  errors: Array<{ id: string | number; title?: string; error: string }>;
}

export async function runMediaMigrationToCloudinary(
  onProgress?: (current: number, total: number, label: string) => void
): Promise<MigrationReport> {
  const migratedItems: TimelineItem[] = [];
  const errors: MigrationReport['errors'] = [];
  let uploadedImages = 0;
  let uploadedVideos = 0;

  for (let i = 0; i < TimelineData.length; i++) {
    const item = TimelineData[i] as TimelineItem & {
      imageUrl?: string;
      videoUrl?: string;
      title?: string;
    };

    onProgress?.(i + 1, TimelineData.length, item.title || `Momento ${i + 1}`);

    let nextImageUrl = item.imageUrl;
    let nextVideoUrl = item.videoUrl;

    if (item.imageUrl && !/^https?:\/\//i.test(item.imageUrl)) {
      try {
        nextImageUrl = await uploadLocalAssetToCloudinary(item.imageUrl, 'image');
        uploadedImages++;
      } catch (err) {
        errors.push({
          id: item.id,
          title: item.title,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }

    if (item.videoUrl && !/^https?:\/\//i.test(item.videoUrl)) {
      try {
        nextVideoUrl = await uploadLocalAssetToCloudinary(item.videoUrl, 'video');
        uploadedVideos++;
      } catch (err) {
        errors.push({
          id: item.id,
          title: item.title,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }

    migratedItems.push({
      ...item,
      imageUrl: nextImageUrl,
      videoUrl: nextVideoUrl,
    });
  }

  return {
    items: migratedItems,
    uploadedImages,
    uploadedVideos,
    errors,
  };
}