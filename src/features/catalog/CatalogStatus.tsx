"use client";

import { useLang } from "@/context/LanguageContext";
import { useTours } from "@/context/CatalogContext";
import { txt } from "@/i18n/text";

type Layout = "cards" | "home" | "rows" | "flight";
export function ResourceStatus({ loading, error, retry, empty = false, layout = "cards", count = 4 }: { loading: boolean; error: boolean; retry?: () => void; empty?: boolean; layout?: Layout; count?: number }) {
  const lang = useLang();
  if (loading) return <div className={`api-skeleton-grid api-skeleton-${layout}`} role="status" aria-label={txt(lang, "Yuklanmoqda", "Загрузка", "Loading")}>
    {Array.from({ length: count }, (_, key) => <div className="api-skeleton" key={key}><div /><p /><p /></div>)}
  </div>;
  if (!error && !empty) return null;
  return <div className="api-status" role={error ? "alert" : "status"}>
    <p>{error ? txt(lang, "Ma’lumotni yuklab bo‘lmadi. Ulanishni tekshiring va qayta urinib ko‘ring.", "Не удалось загрузить данные. Проверьте подключение и повторите запрос.", "Could not load data. Check your connection and try again.") : txt(lang, "Hozircha ma’lumot yo‘q.", "Данных пока нет.", "No data available yet.")}</p>
    {retry && <button type="button" onClick={retry}>{txt(lang, "Qayta urinish", "Повторить", "Retry")}</button>}
  </div>;
}
export default function CatalogStatus({ layout = "cards", count = 4 }: { layout?: Layout; count?: number }) {
  const resource = useTours();
  return <ResourceStatus {...resource} layout={layout} count={count} empty={!resource.tours.length} />;
}
