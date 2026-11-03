export type Tour = {
  id: number;
  slug: string;
  name: string;
  country: string;
  flag: string;
  price: number;
  image: string;
  galleryImages?: string[];
  description: string;
  duration: string;
  category: string;
  badge?: string;
};
