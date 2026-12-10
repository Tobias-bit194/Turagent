import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import { dirname, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const workspace = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const backendDir = resolve(workspace, 'Backend');
const requireBackend = createRequire(resolve(backendDir, 'package.json'));
const backend = 'http://127.0.0.1:44000';
export const customer = 'http://127.0.0.1:44001';
export const crm = 'http://127.0.0.1:44002';

export async function startStack() {
  const url = new URL(process.env.TEST_DATABASE_URL ?? 'http://invalid');
  assert(['127.0.0.1', 'localhost'].includes(url.hostname) && /^postgres(?:ql)?:$/.test(url.protocol)
    && /_test$/.test(url.pathname) && url.href !== process.env.DATABASE_URL,
  'Set TEST_DATABASE_URL to a distinct local, migrated database ending in _test.');
  for (const origin of [backend, customer, crm]) {
    const { hostname, port } = new URL(origin);
    const listener = createServer().listen(Number(port), hostname);
    await once(listener, 'listening');
    await new Promise((resolve) => listener.close(resolve));
  }
  const env = {
    ...process.env, NODE_ENV: 'production', DATABASE_URL: url.href, HOST: '127.0.0.1', PORT: '44000',
    FRONTEND_ORIGINS: `${customer},${crm}`, BACKEND_API_BASE_URL: backend + '/api/v1', CRM_ORIGIN: crm,
    JWT_ACCESS_SECRET: randomUUID() + randomUUID(), SWAGGER_ENABLED: 'true', NEXT_TELEMETRY_DISABLED: '1',
    RESET_MAIL_WEBHOOK: '', ALLOW_TEST_PAYMENTS: 'false',
  };
  const { Database } = requireBackend('./dist/src/core');
  const { ensureRoles } = requireBackend('./dist/src/auth');
  const argon2 = requireBackend('argon2');
  const db = new Database({ datasourceUrl: url.href });
  const run = randomUUID().slice(0, 12);
  const password = 'Local test ' + randomUUID();
  const adminEmail = `audit-staff-${run}@example.test`;
  const slug = `audit-tour-${run}`;
  const name = `Audit Tour ${run}`;
  const children = new Set();
  let api;

  function start(cwd, args, overrides = {}) {
    const child = spawn(process.execPath, args, { cwd, env: { ...env, ...overrides }, stdio: 'ignore', windowsHide: true });
    children.add(child);
    child.once('exit', () => children.delete(child));
    return child;
  }

  async function waitFor(origin, child) {
    const path = origin === backend ? '/api/v1/health' : '/api/backend/health';
    for (let attempt = 0; attempt < 50 && child.exitCode === null; attempt++) {
      try {
        if ((await fetch(origin + path, { signal: AbortSignal.timeout(1500) })).ok) return;
      } catch { /* The listener is still starting. */ }
      await delay(200);
    }
    throw new Error('Local test server failed to start at ' + origin);
  }

  async function stop(child) {
    if (!child || child.exitCode !== null || child.signalCode !== null) return;
    const exited = once(child, 'exit');
    child.kill();
    await exited;
  }

  async function restartBackend() {
    await stop(api);
    api = start(backendDir, ['dist/src/main.js']);
    await waitFor(backend, api);
  }

  async function close() {
    await Promise.all([...children].map(stop));
    await db.$disconnect();
  }

  try {
    await ensureRoles(db);
    const staff = await db.user.create({ data: { email: adminEmail, password: await argon2.hash(password),
      firstName: 'Audit', lastName: 'Staff', roleKey: 'admin' } });
    await db.destination.create({ data: { id: slug, name, country: 'Uzbekistan' } });
    await db.catalog.create({ data: { id: 'tour:' + slug, publicId: slug, slug, name, kind: 'tour', source: 'audit-test',
      destinationId: slug, price: 100, data: { country: 'Uzbekistan', city: name, description: 'Synthetic test trip',
        flag: '', duration: '3 kun', image: '/images/tour-placeholder.svg' } } });
    const services = [
      ['flight', 'Audit Airways', 50, { airline: 'Audit Airways', flightNumber: 'AUDIT1', departureAirport: 'TAS',
        departureCity: 'Tashkent', arrivalAirport: 'SKD', arrivalCity: 'Samarkand', departureTime: '08:00', arrivalTime: '09:00',
        duration: '1 soat', flightClass: 'Economy' }],
      ['hotel', 'Audit Stay', 60, { type: 'hotel', capacity: 4, city: name, country: 'Uzbekistan', amenities: ['wifi'] }],
      ['transport', 'Audit Ride', 30, { type: 'car_rental', priceType: 'per_day', capacity: 4 }],
      ['activity', 'Audit Activity', 10, { type: 'museum' }],
    ];
    await db.catalog.createMany({ data: services.map(([kind, service, price, data]) => ({
      id: `${kind}:${slug}`, publicId: slug, kind, name: service, source: 'audit-test', tourId: 'tour:' + slug, price, data,
    })) });
    await restartBackend();
    await Promise.all([['Turagent', customer], ['luxury-trip-crm', crm]].map(async ([directory, origin]) => {
      const cwd = resolve(workspace, directory);
      const next = createRequire(resolve(cwd, 'package.json')).resolve('next/dist/bin/next');
      const child = start(cwd, [next, 'start', '-H', '127.0.0.1', '-p', new URL(origin).port], {
        FRONTEND_ORIGIN: origin, CRM_NEXT_DIST_DIR: process.env.CRM_NEXT_DIST_DIR ?? '.next-smoke',
      });
      await waitFor(origin, child);
    }));
    return { db, close, restartBackend, run, password, adminEmail, staffId: staff.id, slug, name };
  } catch (error) {
    await close();
    throw error;
  }
}
