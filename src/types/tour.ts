export type Tour = {
  id: string | number;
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
  available?: boolean;
  preferCatalogImage?: boolean;
  nameTranslations?: Partial<Record<"uz" | "ru" | "en", string>>;
  descriptionTranslations?: Partial<Record<"uz" | "ru" | "en", string>>;
};
