import { tours } from "@/data/tours";
import TourCard from "./TourCard";

type Props = {
  query?: string;
};

export default function Destinations({ query = "" }: Props) {
  const popularTours = tours.slice(0, 5);

  const filteredTours = query
    ? tours.filter((tour) =>
        `${tour.name} ${tour.country}`
          .toLowerCase()
          .includes(query.toLowerCase())
      )
    : popularTours;

  return (
    <section id="destinations" className="mb-3 scroll-mt-5">
      {query && (
        <div className="mb-3">
          <h2 className="text-lg font-semibold">
            Qidiruv natijalari: {query}
          </h2>
          <p className="text-xs text-[var(--muted)]">
            {filteredTours.length} ta yo‘nalish topildi
          </p>
        </div>
      )}

      {filteredTours.length > 0 ? (
        <div className="grid grid-cols-5 gap-3">
          {filteredTours.map((tour) => (
            <TourCard key={tour.id} tour={tour} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-6 text-center text-[var(--muted)]">
          Hech qanday yo‘nalish topilmadi.
        </div>
      )}
    </section>
  );
}
