This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Проверка всей системы

Для запуска на Windows выполните `..\start.ps1` после установки зависимостей, настройки `.env` и запуска PostgreSQL. Скрипт проверяет порты и здоровье Backend и обеих панелей. Подготовка БД описана в [Backend README](../Backend/README.md).

Для Playwright подготовьте отдельную локальную PostgreSQL с именем, которое заканчивается на `_test`, и примените к ней миграции. Соберите Backend и обе панели. При сборке задайте `BACKEND_API_BASE_URL=http://127.0.0.1:44000/api/v1` и для CRM `CRM_NEXT_DIST_DIR=.next-smoke`. Затем в Customer Panel укажите `TEST_DATABASE_URL` и выполните `npm run test:e2e`. Порты 44000–44002 должны быть свободны. Для браузера используется установленный Edge либо Chromium Playwright после `npx playwright install chromium`. Другой Chromium можно указать через `AUDIT_BROWSER_PATH`.

Проверка создаёт уникальные тестовые записи и сама запускает обе production-панели и Backend. HTML и снимки сохраняются в `../AUDIT_REPORT`. Трассировка включается только для гостевых сценариев при сбое. Ход аудита описан в [отчёте](../AUDIT_REPORT/FULL_SYSTEM_AUDIT.md).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Подключение Backend

Инструкции по локальному запуску, миграциям, импорту каталога и созданию администратора находятся в [Backend README](../Backend/README.md). Переменные Customer Panel перечислены в `.env.example`.
