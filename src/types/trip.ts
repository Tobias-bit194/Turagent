export type Cabin = "economy" | "business";
export type StayKind = "hotel" | "hostel";
export type TransportKind = "taxi" | "transfer" | "car" | "other";
export type ActivityKind = "park" | "museum" | "history" | "tour" | "entertainment" | "nature";
export type Copy = readonly [string, string, string];

export type DemoFlight = {
  id: string;
  airline: string;
  departTime: string;
  arriveTime: string;
  returnDepart: string;
  returnArrive: string;
  duration: string;
  stops: 0 | 1;
  cabin: Cabin;
  pricePerPerson: number;
};

export type DemoStay = {
  id: string;
  name: string;
  kind: StayKind;
  area: Copy;
  description: Copy;
  amenities: string[];
  pricePerNight: number;
  image: string;
};

export type DemoTransport = {
  id: string;
  kind: TransportKind;
  name: Copy;
  description: Copy;
  price: number;
  perDay: boolean;
};

export type DemoActivity = {
  id: string;
  kind: ActivityKind;
  name: Copy;
  description: Copy;
  duration: Copy;
  pricePerPerson: number;
  image: string;
};

export type SavedTrip = {
  id: string;
  createdAt: string;
  destinationSlug: string;
  departureId: string;
  departDate: string;
  returnDate: string;
  travelers: number;
  flightId: string | null;
  stayId: string | null;
  transportId: string | null;
  activityIds: string[];
  budget: string;
};
