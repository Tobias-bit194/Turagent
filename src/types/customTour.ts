export const serviceIds = ["flight", "hotel", "transfer", "meals", "excursions", "guide", "visa", "insurance"] as const;
export const styleIds = ["leisure", "city", "culture", "extreme", "cruise"] as const;
export const starIds = ["3", "4", "5", "any"] as const;
export const budgetIds = ["1000", "2500", "5000", "over"] as const;

export type ServiceId = (typeof serviceIds)[number];
export type StyleId = (typeof styleIds)[number];
export type StarId = (typeof starIds)[number];
export type BudgetId = (typeof budgetIds)[number];
export type RequestStatus = "pending" | "new" | "in_progress" | "closed" | "answered";

export type CustomTourRequest = {
  id: string;
  createdAt: string;
  destination: string;
  startDate: string;
  endDate: string;
  travelers: number;
  style: StyleId;
  stars: StarId;
  budget: BudgetId;
  services: ServiceId[];
  notes: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  status: RequestStatus;
  adminReply: string;
  repliedAt: string | null;
};

export type CustomTourDraft = Omit<CustomTourRequest, "id" | "createdAt" | "status" | "adminReply" | "repliedAt">;
