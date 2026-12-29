import {
  collection,
  getDocs,
  addDoc,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "./firebase";
import type { TimelineItem } from "../types";

const ITEMS_COLLECTION = "items";

export type NewTimelineItem = Omit<TimelineItem, "id">;

export async function fetchTimelineItems(): Promise<TimelineItem[]> {
  const q = query(
    collection(db, ITEMS_COLLECTION),
    orderBy("createdAt", "desc"),
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data();

    return {
      id: docSnap.id,
      date: String(data.date ?? ""),
      title: String(data.title ?? ""),
      shortDescription: String(data.shortDescription ?? ""),
      fullStory: String(data.fullStory ?? ""),
      imageUrl: data.imageUrl ? String(data.imageUrl) : undefined,
      videoUrl: data.videoUrl ? String(data.videoUrl) : undefined,
    };
  });
}

export async function createTimeLineItem(
  input: NewTimelineItem,
): Promise<TimelineItem> {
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

  return{
    id: docRef.id,
    date: payload.date,
    title: payload.title,
    shortDescription: payload.shortDescription,
    fullStory: payload.fullStory,
    imageUrl: payload.imageUrl ?? undefined,
    videoUrl: payload.videoUrl ?? undefined,
  }
}
