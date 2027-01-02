import {
  collection,
  getDocs,
  addDoc,
} from "firebase/firestore";
import { db } from "./firebase";
import type { TimelineItem } from "../types";

const ITEMS_COLLECTION = "items";

export type NewTimelineItem = Omit<TimelineItem, "id">;

export type TimelineItemRecord = TimelineItem & {
  createdAt?: number;
};

export async function fetchTimelineItems(): Promise<TimelineItemRecord[]> {
  const snapshot = await getDocs(collection(db, ITEMS_COLLECTION));

  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    const rawCreatedAt = data.createdAt;
    const createdAt =
      typeof rawCreatedAt === "number"
        ? rawCreatedAt
        : rawCreatedAt && typeof rawCreatedAt.toMillis === "function"
          ? rawCreatedAt.toMillis()
          : undefined;

    return {
      id: docSnap.id,
      date: String(data.date ?? ""),
      title: String(data.title ?? ""),
      shortDescription: String(data.shortDescription ?? ""),
      fullStory: String(data.fullStory ?? ""),
      imageUrl: data.imageUrl ? String(data.imageUrl) : undefined,
      videoUrl: data.videoUrl ? String(data.videoUrl) : undefined,
      createdAt,
    };
  });
}

export async function createTimeLineItem(
  input: NewTimelineItem,
): Promise<TimelineItemRecord> {
  const createdAt = Date.now();
  const payload = {
    date: input.date.trim(),
    title: input.title.trim(),
    shortDescription: input.shortDescription.trim(),
    fullStory: (input.fullStory || input.shortDescription).trim(),
    imageUrl: input.imageUrl?.trim() ? input.imageUrl.trim() : null,
    videoUrl: input.videoUrl?.trim() ? input.videoUrl.trim() : null,
    createdAt,
  };

  const docRef = await addDoc(collection(db, ITEMS_COLLECTION), payload);

  return {
    id: docRef.id,
    date: payload.date,
    title: payload.title,
    shortDescription: payload.shortDescription,
    fullStory: payload.fullStory,
    imageUrl: payload.imageUrl ?? undefined,
    videoUrl: payload.videoUrl ?? undefined,
    createdAt,
  };
}