export type MessageCategory = "booking" | "offer" | "news" | "notice";

export type TravelMessage = {
  id: string;
  category: MessageCategory;
  title: string;
  preview: string;
  body: string;
  date: string;
  initialUnread: boolean;
  tourSlug?: string;
  bookingId?: string;
  threadId?: string;
};
