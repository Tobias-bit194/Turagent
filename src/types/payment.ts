export type PaymentStatus = "successful" | "pending" | "cancelled";

export type Payment = {
  id: string;
  bookingId?: string;
  tourSlug: string;
  amount: number;
  currency: "USD";
  date: string;
  status: PaymentStatus;
  method: string;
  test?: boolean;
};
