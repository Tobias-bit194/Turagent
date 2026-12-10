import { test, expect } from '@playwright/test';
import { resolve } from 'node:path';
import { crm, customer, startStack } from './stack.mjs';

const screenshots = '../AUDIT_REPORT/screenshots';
const crmPages = ['activities', 'bookings', 'content', 'customers', 'dashboard', 'destinations', 'favorites', 'flights',
  'messages', 'offers', 'packages', 'payments', 'reports', 'requests', 'reviews', 'roles', 'settings', 'stays', 'support',
  'tours', 'transport', 'trips'];
let stack;

test.beforeEach(async () => { stack = await startStack(); });
test.afterEach(async () => { await stack?.close(); stack = undefined; });

async function open(context, origin, path) {
  await context.addInitScript(() => {
    localStorage.setItem('luxury-travel-lang', 'en');
    localStorage.setItem('lt-lang', 'en');
  });
  const page = await context.newPage();
  await page.goto(origin + path, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  return page;
}

async function signInStaff(page) {
  const form = page.locator('form');
  await form.locator('input[autocomplete=username]').fill(stack.adminEmail);
  await form.locator('input[autocomplete=current-password]').fill(stack.password).catch(() => { throw new Error('Could not fill CRM password'); });
  await form.locator('button[type=submit]').click();
  await expect(page).toHaveURL(/\/admin\/dashboard/);
}

async function registerCustomer(page, email, lastName) {
  const register = page.locator('form.auth-fields');
  await register.locator('#register-first-name').fill('Audit');
  await register.locator('#register-last-name').fill(lastName);
  await register.locator('#register-email').fill(email);
  for (const selector of ['#register-password', '#register-confirm-password']) {
    await register.locator(selector).fill(stack.password).catch(() => { throw new Error('Could not fill registration password'); });
  }
  await register.locator('button[type=submit]').click();
  await expect(page).toHaveURL(/\/profile/);
}

const day = (days) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
const next = (page) => page.getByRole('button', { name: 'Next', exact: true }).click();
const choice = (page, kind, name) => page.locator(`button[data-kind=${kind}]`).filter({ hasText: name });

test('customer saves and submits a trip, CRM responds, and PostgreSQL survives restart', async ({ browser }) => {
  const customerContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const adminContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  try {
    const page = await open(customerContext, customer, '/home');
    const staff = await open(adminContext, crm, '/admin/login');
    const email = `audit-customer-${stack.run}@example.test`;
    const lastName = `Browser ${stack.run}`;
    const reply = `Itinerary confirmed by CRM ${stack.run}`;
    await page.getByRole('button', { name: 'Profile menu', exact: true }).click();
    await page.getByRole('link', { name: 'Sign in', exact: true }).first().click();
    await page.locator('a[href="/register"]').filter({ visible: true }).first().click();
    await registerCustomer(page, email, lastName);
    await expect(page.getByRole('textbox', { name: 'Email', exact: true })).toHaveValue(email);
    await page.getByRole('button', { name: 'Profile menu', exact: true }).click();
    await page.getByRole('button', { name: 'Sign out', exact: true }).click();
    await expect(page).toHaveURL(/\/login/);
    await page.locator('#login-email').fill(email);
    await page.locator('#login-password').fill(stack.password).catch(() => { throw new Error('Could not fill customer password'); });
    await page.locator('form.auth-fields button[type=submit]').click();
    await expect(page).toHaveURL(/\/profile/);
    await page.reload();
    await expect(page.getByRole('textbox', { name: 'Email', exact: true })).toHaveValue(email);
    const registered = await stack.db.user.findUniqueOrThrow({ where: { email } });
    expect(registered.roleKey).toBe('customer');

    await signInStaff(staff);
    await staff.goto(crm + '/admin/customers');
    await expect(staff.getByText(lastName, { exact: false }).first()).toBeVisible();

    await page.goto(customer + '/trip-builder');
    await choice(page, 'destination', stack.name).click();
    await page.getByLabel('Departure date', { exact: true }).fill(day(20));
    await page.getByLabel('Return date', { exact: true }).fill(day(22));
    await next(page);
    await choice(page, 'flight', 'Audit Airways').click();
    for (const [toggle, language, code] of [
      ['Change language', 'Русский', 'ru'], ['Сменить язык', 'O‘zbekcha', 'uz'], ['Tilni almashtirish', 'English', 'en'],
    ]) {
      await page.getByRole('button', { name: toggle, exact: true }).click();
      await page.getByRole('option', { name: language, exact: true }).click();
      await expect(page.locator('html')).toHaveAttribute('lang', code);
      await expect(choice(page, 'flight', 'Audit Airways')).toHaveAttribute('aria-pressed', 'true');
    }
    await next(page);
    await choice(page, 'stay', 'Audit Stay').click();
    await next(page);
    await choice(page, 'transport', 'Audit Ride').click();
    await next(page);
    await choice(page, 'activity', 'Audit Activity').click();
    await next(page);
    await expect(page.getByRole('button', { name: 'Save trip', exact: true })).toBeEnabled();
    await page.getByRole('button', { name: 'Save trip', exact: true }).click();
    await expect(page.getByText('Trip saved.', { exact: true })).toBeVisible();
    let trip = await stack.db.trip.findFirstOrThrow({ where: { userId: registered.id } });
    expect(Number(trip.total)).toBe(300);
    expect(trip.snapshot.costs).toEqual({ flight: 100, stay: 120, transport: 60, activities: 20, total: 300 });
    await page.screenshot({ path: resolve(screenshots, 'customer-trip-summary.png') });

    await page.goto(customer + '/profile#my-trips');
    await page.locator('#my-trips').getByRole('link', { name: 'Edit', exact: true }).click();
    await expect(page).toHaveURL(new RegExp('trip=' + trip.id));
    await page.getByRole('button', { name: 'Change', exact: true }).first().click();
    await expect(page.getByLabel('Departure date', { exact: true })).toHaveValue(day(20));
    await page.getByRole('button', { name: 'More travelers', exact: true }).click();
    await next(page);
    await expect(choice(page, 'flight', 'Audit Airways')).toHaveAttribute('aria-pressed', 'true');
    await next(page);
    await expect(choice(page, 'stay', 'Audit Stay')).toHaveAttribute('aria-pressed', 'true');
    await next(page);
    await expect(choice(page, 'transport', 'Audit Ride')).toHaveAttribute('aria-pressed', 'true');
    await next(page);
    await choice(page, 'activity', 'Audit Activity').click();
    await next(page);
    await page.getByRole('button', { name: 'Save trip', exact: true }).click();
    await expect(page.getByText('Trip saved.', { exact: true })).toBeVisible();
    trip = await stack.db.trip.findUniqueOrThrow({ where: { id: trip.id } });
    expect(trip.travelers).toBe(3);
    expect(Number(trip.total)).toBe(330);
    await page.reload();
    const submit = page.getByRole('button', { name: 'Send request to admin', exact: true });
    await submit.dblclick();
    await expect(page.getByText('Request submitted to the CRM.', { exact: true })).toBeVisible();
    const bookings = await stack.db.booking.findMany({ where: { tripId: trip.id } });
    expect(bookings).toHaveLength(1);
    const [booking] = bookings;
    expect(booking.status).toBe('pending');
    expect(Number(booking.total)).toBe(330);

    await staff.goto(crm + '/admin/bookings');
    await staff.getByRole('row').filter({ hasText: booking.id.slice(0, 8).toUpperCase() }).click();
    const dialog = staff.getByRole('dialog');
    await expect(dialog.getByText(email)).toBeVisible();
    await expect(dialog.getByText(/Audit Airways.*Audit Stay.*Audit Ride/)).toBeVisible();
    await dialog.locator('textarea').fill(reply);
    await dialog.locator('button[type=submit]').click();
    await expect(dialog.locator('textarea')).toHaveValue('');
    await dialog.locator('#booking-status').press('ArrowDown');
    await expect(staff.locator('.ant-select-item-option').filter({ hasText: /^Completed$/ })).toHaveCount(0);
    await staff.locator('.ant-select-item-option').filter({ hasText: /^Confirmed$/ }).click();
    await dialog.getByRole('button', { name: /save status/i }).click();
    await expect(dialog).toBeHidden();
    await staff.screenshot({ path: resolve(screenshots, 'crm-booking-status.png') });

    await page.goto(customer + '/bookings');
    const card = page.locator('article[data-status="upcoming"]').filter({ hasText: stack.name });
    await expect(card).toContainText('$330');
    await page.getByRole('button', { name: /Notifications.*unread/i }).click();
    await expect(page.getByText('Status updated', { exact: true })).toBeVisible();
    await page.goto(customer + '/messages');
    await expect(page.getByText(reply, { exact: true }).first()).toBeVisible();
    await page.screenshot({ path: resolve(screenshots, 'customer-crm-reply.png') });

    await stack.restartBackend();
    await page.reload();
    await expect(page.getByText(reply, { exact: true }).first()).toBeVisible();
    await staff.reload();
    await expect(staff.getByRole('row').filter({ hasText: booking.id.slice(0, 8).toUpperCase() })).toContainText('Confirmed');
    const stored = await stack.db.booking.findUniqueOrThrow({ where: { id: booking.id }, include: { history: true } });
    expect(stored.status).toBe('confirmed');
    expect(stored.history.map(({ status }) => status).sort()).toEqual(['confirmed', 'pending']);
    expect(Number(stored.total)).toBe(330);
    expect(await stack.db.auditLog.count({ where: { actorId: stack.staffId, targetId: booking.id, action: 'bookingStatus' } })).toBe(1);

    const sameContext = await open(customerContext, crm, '/admin/login');
    await signInStaff(sameContext);
    await customerContext.clearCookies({ name: 'lt_customer_access' });
    await page.goto(customer + '/profile');
    await expect(page.getByRole('textbox', { name: 'Email', exact: true })).toHaveValue(email);
    await sameContext.goto(crm + '/admin/bookings');
    await expect(sameContext.getByRole('row').filter({ hasText: booking.id.slice(0, 8).toUpperCase() })).toContainText('Confirmed');
  } finally {
    await Promise.all([customerContext.close(), adminContext.close()]);
  }
});

test('CRM renders all 22 sections with an active session', async ({ context }) => {
  const page = await open(context, crm, '/admin/login');
  await signInStaff(page);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.name));
  const sidebar = await page.locator('nav a[href^="/admin/"]').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  const ordered = [...sidebar.map((path) => path.split('/').at(-1)), ...crmPages.filter((section) => !sidebar.includes('/admin/' + section))];
  for (const section of ordered) {
    await test.step(section, async () => {
      const path = '/admin/' + section;
      if (sidebar.includes(path)) {
        if (!page.url().endsWith(path)) await page.locator(`nav a[href="${path}"]`).filter({ visible: true }).first().click();
      } else {
        expect((await page.goto(crm + path))?.status()).toBe(200);
      }
      await expect(page).toHaveURL(new RegExp(path + '$'));
      await expect(page.locator('h1').first()).toBeVisible();
    });
  }
  expect(errors).toEqual([]);
});

test('CRM page editor publishes help copy and metadata on the Customer page', async ({ browser }) => {
  const staffContext = await browser.newContext();
  const customerContext = await browser.newContext();
  try {
    const staff = await open(staffContext, crm, '/admin/login');
    const page = await open(customerContext, customer, '/help');
    await signInStaff(staff);
    await staff.goto(crm + '/admin/content');
    await staff.getByRole('button', { name: 'Add', exact: true }).first().click();
    const dialog = staff.getByRole('dialog');
    const hero = `Support ${stack.run}`;
    for (const [label, value] of [['Name', hero], ['Path', '/help'], ['Hero heading', hero],
      ['Description', 'Published support copy'], ['SEO title', hero], ['SEO description', 'Published support description']]) {
      await dialog.getByLabel(label, { exact: true }).fill(value);
    }
    await dialog.locator('button[type=submit]').click();
    await expect(dialog).toBeHidden();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: hero })).toBeVisible();
    await expect(page.getByText('Published support copy', { exact: true })).toBeVisible();
    await expect(page).toHaveTitle(new RegExp(hero));
  } finally {
    await Promise.all([staffContext.close(), customerContext.close()]);
  }
});

test('favorites, tour price, review moderation and custom tour requests synchronize', async ({ browser }) => {
  const customerContext = await browser.newContext();
  const staffContext = await browser.newContext();
  try {
    const page = await open(customerContext, customer, '/register');
    const staff = await open(staffContext, crm, '/admin/login');
    await registerCustomer(page, `audit-catalog-${stack.run}@example.test`, `Catalog ${stack.run}`);
    await signInStaff(staff);
    await page.goto(customer + '/' + stack.slug);
    await page.getByRole('button', { name: /add to favorites$/ }).filter({ visible: true }).first().click();
    await expect(page.getByRole('button', { name: /remove from favorites$/ }).filter({ visible: true }).first()).toBeVisible();
    await page.goto(customer + '/favorites');
    await expect(page.getByText(stack.name, { exact: true }).first()).toBeVisible();
    await page.reload();
    await page.getByRole('button', { name: /remove from favorites$/ }).filter({ visible: true }).first().click();
    await expect(page.getByText(stack.name, { exact: true })).toHaveCount(0);

    await staff.goto(crm + '/admin/tours');
    await expect(staff.getByRole('row').filter({ has: staff.getByRole('button', { name: 'Edit', exact: true }) }).first()).toBeVisible();
    await staff.getByPlaceholder('Search', { exact: true }).fill(stack.slug);
    await staff.getByRole('row').filter({ hasText: stack.name }).getByRole('button', { name: 'Edit', exact: true }).click();
    const edit = staff.getByRole('dialog');
    await edit.getByLabel('Price', { exact: true }).fill('135');
    await edit.locator('button[type=submit]').click();
    await expect(edit).toBeHidden();
    await page.goto(customer + '/' + stack.slug);
    await expect(page.getByText(/\$135/).filter({ visible: true }).first()).toBeVisible();

    const review = `Test itinerary review ${stack.run}`;
    await page.goto(customer + '/profile#reviews');
    const form = page.locator('#reviews form');
    await form.locator('#review-tour').selectOption(stack.slug);
    await form.getByRole('button', { name: '5 stars', exact: true }).click();
    await form.locator('#review-text').fill(review);
    await form.getByRole('button', { name: 'Save review', exact: true }).click();
    await expect(form.getByRole('status')).toContainText('Review submitted for moderation.');
    await page.goto(customer + '/' + stack.slug);
    await expect(page.getByText(review, { exact: true })).toHaveCount(0);
    await staff.goto(crm + '/admin/reviews');
    const article = staff.locator('article').filter({ hasText: review });
    await article.getByRole('button', { name: /approve|publish/i }).click();
    await expect(article.getByRole('button', { name: /approve|publish/i })).toBeDisabled();
    await page.reload();
    await expect(page.getByText(review, { exact: true })).toBeVisible();

    await page.goto(customer + '/custom-tour');
    const destination = `Custom destination ${stack.run}`;
    await page.locator('#custom-destination').fill(destination);
    await page.locator('#custom-start').fill(day(-2));
    await page.locator('#custom-end').fill(day(24));
    await page.locator('#custom-phone').fill('+998 000 000 000');
    const send = page.getByRole('button', { name: 'Send the request to the administrator', exact: true });
    await send.click();
    await expect(page.getByText('Choose today or a later start date.', { exact: true })).toBeVisible();
    await page.locator('#custom-start').fill(day(20));
    await send.click();
    await expect(page.locator('#my-requests').getByText(destination, { exact: true })).toBeVisible();
    await staff.goto(crm + '/admin/requests');
    await expect(staff.getByRole('row').filter({ hasText: destination })).toBeVisible();
  } finally {
    await Promise.all([customerContext.close(), staffContext.close()]);
  }
});

test.describe('public Customer routes', () => {
  test.beforeEach(async ({ context }) => { await context.tracing.start({ screenshots: true, snapshots: true }); });
  test.afterEach(async ({ context }, result) => {
    await context.tracing.stop(result.status !== result.expectedStatus ? { path: result.outputPath('trace.zip') } : undefined);
  });

  test('public and guest pages render at desktop size', async ({ context }) => {
    const page = await open(context, customer, '/');
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.name));
    for (const path of ['/', '/home', '/destinations', '/special-offers', '/' + stack.slug, '/trip-builder',
      '/booking?tour=' + stack.slug, '/bookings', '/custom-tour', '/favorites', '/profile', '/payments', '/messages',
      '/help', '/login', '/register', '/reset-password', '/admin']) {
      await test.step(path, async () => {
        const response = await page.goto(customer + path, { waitUntil: 'domcontentloaded' });
        expect.soft(response?.status(), path).toBe(200);
        const content = path === '/profile' ? page.locator('main a[href="/login"]').filter({ visible: true })
          : page.locator('h1').filter({ visible: true });
        await expect.soft(content.first(), path).toBeVisible({ timeout: 3000 });
      });
    }
    const missing = await page.goto(customer + '/audit-missing-slug');
    expect.soft(missing?.status()).toBe(404);
    expect.soft(errors).toEqual([]);
    await page.goto(customer + '/home', { waitUntil: 'domcontentloaded' });
    await page.screenshot({ path: resolve(screenshots, 'customer-home-desktop.png') });
  });

  test('mobile navigation and six builder steps, with locale and viewport checks', async ({ context }) => {
    const page = await open(context, customer, '/home');
    await page.setViewportSize({ width: 390, height: 844 });
    const navigation = page.getByRole('navigation', { name: 'Main navigation' });
    await expect(navigation).toBeVisible();
    await page.screenshot({ path: resolve(screenshots, 'customer-home-mobile-390.png') });
    await navigation.locator('a[href="/trip-builder"]').click();
    await choice(page, 'destination', stack.name).click();
    await page.locator('.tb-fields select').selectOption('bukhara');
    await page.getByLabel('Departure date', { exact: true }).fill(day(20));
    await page.getByLabel('Return date', { exact: true }).fill(day(22));
    await next(page);
    await expect(page.getByText('No flights from the selected city to this destination.')).toBeVisible();
    await page.locator('.mobile-trip-progress-button').click();
    await page.getByRole('button', { name: '1. Destination', exact: true }).click();
    await page.locator('.tb-fields select').selectOption('tashkent');
    await page.getByLabel('Departure date', { exact: true }).fill(day(25));
    await page.getByLabel('Return date', { exact: true }).fill(day(27));
    await next(page);
    await choice(page, 'flight', 'Audit Airways').click();
    await next(page);
    await choice(page, 'stay', 'Audit Stay').click();
    await next(page);
    await choice(page, 'transport', 'Audit Ride').click();
    await next(page);
    await choice(page, 'activity', 'Audit Activity').click();
    await next(page);
    await expect(page.getByRole('heading', { name: 'Trip summary' })).toBeVisible();
    await page.screenshot({ path: resolve(screenshots, 'customer-builder-mobile-390.png') });
    for (const width of [320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440, 1920]) {
      await test.step(`${width}px`, async () => {
        await page.setViewportSize({ width, height: 844 });
        expect.soft(await page.evaluate(() => document.documentElement.scrollWidth), `${width}px`).toBeLessThanOrEqual(width);
      });
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const lang of ['uz', 'ru', 'en']) {
      for (const theme of ['light', 'dark']) {
        await test.step(`${lang} / ${theme}`, async () => {
          const isolated = await page.context().browser().newContext();
          try {
            await isolated.addInitScript(([lang, theme]) => {
              localStorage.setItem('luxury-travel-lang', lang);
              localStorage.setItem('luxury-travel-theme', theme);
            }, [lang, theme]);
            const localized = await isolated.newPage();
            await localized.goto(customer + '/home', { waitUntil: 'domcontentloaded' });
            await expect(localized.locator('html')).toHaveAttribute('lang', lang);
            expect(await localized.locator('html').getAttribute('data-theme') ?? 'dark').toBe(theme);
            await expect(localized.locator('h1').filter({ visible: true })).toBeVisible();
          } finally { await isolated.close(); }
        });
      }
    }
  });
});
