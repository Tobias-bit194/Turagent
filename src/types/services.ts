type ServiceRecord = {
  id: string;
  destinationSlug: string;
  name: string;
  city: string;
  country: string;
  image: string;
  galleryImages: string[];
  description: string;
  currency: "USD";
  capacity?: number;
  available: boolean;
};
export type Hotel = ServiceRecord & {
  type: "hotel" | "hostel" | "apartment" | "villa";
  pricePerNight: number;
  amenities: string[];
  address?: string;
  rating?: number;
  stars?: number;
};
export type Transport = ServiceRecord & {
  type: "transfer" | "taxi" | "car_rental" | "other";
  vehicle?: string;
  price: number;
  priceType: "per_trip" | "per_day";
  luggage?: number;
  features: string[];
};
