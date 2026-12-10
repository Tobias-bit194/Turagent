import type { Tour } from "./tour";
import type { Flight } from "./flight";

export type Cabin = "economy" | "business";
export type StayKind = "hotel" | "hostel" | "apartment" | "villa";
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
  preferCatalogImage?: boolean;  source?: "api" | "local";
  apiId?: string;
  destinationSlug?: string;
  legacyIds?: string[];
  available?: boolean;
  galleryImages?: string[];
  capacity?: number;
  rating?: number;
  stars?: number;
  localSupplement?: { area: Copy; description: Copy; amenities: string[] };
};

export type DemoTransport = {
  id: string;
  kind: TransportKind;
  name: Copy;
  description: Copy;
  price: number;
  perDay: boolean;
  source?: "api" | "local";
  apiId?: string;
  destinationSlug?: string;
  legacyIds?: string[];
  available?: boolean;
  priceType?: "per_trip" | "per_day";
  image?: string;
  galleryImages?: string[];
  capacity?: number;
  luggage?: number;
  vehicle?: Copy;
  features?: string[];
  localSupplement?: { name: Copy; description: Copy };
};

export type DemoActivity = {
  id: string;
  kind: ActivityKind;
  name: Copy;
  description: Copy;
  duration: Copy;
  pricePerPerson: number;
  image: string;
  preferCatalogImage?: boolean;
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
  updatedAt?: string;
  snapshot?: TripSnapshot;
};

export type TripSnapshot = {
  tour: Tour;
  flight: Flight;
  stay: DemoStay | null;
  transport: DemoTransport | null;
  activities: DemoActivity[];
  costs: { flight: number; stay: number; transport: number; activities: number; total: number };
};

export type TripRequest = {
  id: string;
  createdAt: string;
  destination: string;
  departDate: string;
  returnDate: string;
  travelers: number;
  flight: string;
  stay: string;
  transport: string;
  activities: string;
  total: number;
  status: "pending";
  trip?: SavedTrip;
};
