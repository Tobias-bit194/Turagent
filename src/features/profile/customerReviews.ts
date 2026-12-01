import { CustomerReview } from "@/types/review";

const STORAGE_KEY = "luxury-travel-customer-reviews";
const serverReviews: CustomerReview[] = [];
const listeners = new Set<() => void>();
let current: CustomerReview[] | null = null;

function isReview(value: unknown): value is CustomerReview {
  if (!value || typeof value !== "object") return false;
  const review = value as CustomerReview;
  return typeof review.id === "string"
    && typeof review.tourSlug === "string"
    && Number.isInteger(review.rating)
    && review.rating >= 1
    && review.rating <= 5
    && typeof review.text === "string"
    && typeof review.authorName === "string"
    && typeof review.createdAt === "string";
}

function readReviews(): CustomerReview[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(stored)) return [];
    return stored.filter(isReview).slice(0, 20);
  } catch {
    return [];
  }
}

export function getReviewsSnapshot() {
  if (current === null) current = readReviews();
  return current;
}

export function getReviewsServerSnapshot() {
  return serverReviews;
}

function notify() {
  listeners.forEach((listener) => listener());
}

function syncFromStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  current = readReviews();
  notify();
}

export function subscribeReviews(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", syncFromStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", syncFromStorage);
  };
}

export function saveReviewLocally(review: CustomerReview) {
  const next = [review, ...getReviewsSnapshot().filter((item) => item.id !== review.id)].slice(0, 20);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    return false;
  }
  current = next;
  notify();
  return true;
}
