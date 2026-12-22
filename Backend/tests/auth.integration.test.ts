import { execute, fixtureUser, row, rows } from './fixtures.js';
import { closeDatabasePool } from '../src/lib/db.js';
import 'dotenv/config';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import test from 'node:test';

test('Auth.js HTTP flow with PostgreSQL', { skip: !process.env.AUTH_TEST_DATABASE_URL }, async (t) => {
  process.env.DATABASE_URL = process.env.AUTH_TEST_DATABASE_URL;
  process.env.AUTH_SECRET = 'integration-test-secret-only-1234567890';
  process.env.NODE_ENV = 'test';
  const { createApp } = await import('../src/app.js');
  const { hashPassword, verifyPassword } = await import('../src/utils/password.js');
  const runId = randomUUID();
  const email = `auth-${runId}@CarRental.example`;
  const adminEmail = `admin-${runId}@CarRental.example`;
  const guestEmail = `guest-${runId}@CarRental.example`;
  const password = 'ExamplePassword123!';
  const server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const clients = () => {
    const cookies = new Map<string, string>();
    return {
      cookies,
      async request(path: string, method = 'GET', body?: unknown, extraHeaders: Record<string, string> = {}) {
        const response = await fetch(base + path, {
          method, redirect: 'manual',
          headers: { cookie: [...cookies].map(([k, v]) => `${k}=${v}`).join('; '),
            ...(body === undefined ? {} : { 'content-type': 'application/json' }), ...extraHeaders },
          body: body === undefined ? undefined : JSON.stringify(body),
        });
        for (const cookie of response.headers.getSetCookie()) {
          const [pair] = cookie.split(';');
          const separator = pair.indexOf('=');
          cookies.set(pair.slice(0, separator), pair.slice(separator + 1));
        }
        const text = await response.text();
        let data: any;
        try { data = JSON.parse(text); } catch { data = text; }
        return { response, data };
      },
      async login(loginEmail: string, loginPassword: string, path = '/api/auth/login') {
        return this.request(path, 'POST', { email: loginEmail, password: loginPassword });
      },
    };
  };
  const member = clients();
  const otherDevice = clients();
  const anonymous = clients();
  let memberId: string;
  try {
    await t.test('anonymous access and forged cross-origin requests are rejected', async () => {
      assert.equal((await anonymous.request('/api/auth/me')).response.status, 401);
      assert.equal((await anonymous.request('/api/bookings')).response.status, 401);
      assert.equal((await anonymous.request('/api/auth/change-password', 'POST', {})).response.status, 401);
      assert.equal((await anonymous.request('/api/auth/register', 'POST', {}, { origin: 'https://attacker.example' })).response.status, 403);
      assert.equal((await anonymous.request('/api/auth/register', 'POST')).response.status, 415);
    });
    await t.test('registration validates fields, normalizes email, hashes passwords and rejects duplicate accounts', async () => {
      assert.equal((await member.request('/api/auth/register', 'POST', { email, name: 'Test', password: 'short' })).response.status, 400);
      assert.equal((await member.request('/api/auth/register', 'POST', { email, name: 'Test', password, role: 'ADMIN' })).response.status, 400);
      const result = await member.request('/api/auth/register', 'POST', { email: `  ${email.toUpperCase()}  `, name: 'Test Member', password });
      assert.equal(result.response.status, 201);
      assert.equal(result.data.data.email, email);
      assert.equal(result.data.data.role, 'USER');
      assert.equal('password' in result.data.data, false);
      memberId = result.data.data.id;
      const stored = await row('SELECT * FROM users WHERE "id" = $1', [memberId]);
      assert.notEqual(stored.password, password);
      assert.equal(await verifyPassword(password, stored.password), true);
      assert.equal((await member.request('/api/auth/register', 'POST', { email, name: 'Test', password })).response.status, 409);
    });
    await t.test('login requires JSON and rejects wrong credentials', async () => {
      assert.equal((await anonymous.request('/api/auth/login', 'POST')).response.status, 415);
      assert.equal((await anonymous.login(email, 'wrong-password')).response.status, 401);
      assert.equal((await anonymous.request('/api/auth/me')).response.status, 401);
    });
    await t.test('login issues HttpOnly cookies and valid sessions', async () => {
      const result = await member.login(email, password);
      assert.equal(result.response.status, 200);
      assert.equal(result.data.success, true);
      assert.match(result.response.headers.getSetCookie().join(';'), /HttpOnly/i);
      assert.equal((await member.request('/api/auth/me')).data.data.id, memberId);
      const session = await member.request('/api/auth/session');
      assert.equal(session.data.user.id, memberId);
      assert.equal(session.data.user.role, 'USER');
      assert.equal('sessionVersion' in session.data.user, false);
      assert.equal('password' in session.data.user, false);
      const second = await otherDevice.login(email, password);
      assert.equal(second.response.status, 200);
      assert.equal((await otherDevice.request('/api/auth/me')).response.status, 200);
    });
    await t.test('tampered cookies cannot impersonate an authenticated user', async () => {
      const attacker = clients();
      for (const [name, value] of member.cookies) attacker.cookies.set(name, value);
      attacker.cookies.set('CarRental_session', 'invalid-session-token');
      assert.equal((await attacker.request('/api/auth/me')).response.status, 401);
    });
    await t.test('members cannot access admin routes or impersonate another member', async () => {
      assert.equal((await member.request('/api/bookings')).response.status, 403);
      assert.equal((await member.request('/api/cars/add', 'POST', {})).response.status, 403);
      assert.equal((await member.request('/api/bookings/fake/status', 'PATCH', { status: 'APPROVED' })).response.status, 403);
      const input = { carId: 'fake', userId: 'another-user', startDateTime: '2026-12-01T10:00:00Z', endDateTime: '2026-12-01T12:00:00Z' };
      assert.equal((await member.request('/api/bookings', 'POST', input)).response.status, 403);
      assert.equal((await anonymous.request('/api/bookings', 'POST', input)).response.status, 401);
    });
    await t.test('admin privileges, role changes and inactive accounts are read from the database', async () => {
      await fixtureUser({ email: adminEmail, name: 'Test Admin', password: await hashPassword(password), role: 'ADMIN' });
      const admin = clients();
      await admin.login(adminEmail, password);
      assert.equal((await admin.request('/api/bookings')).response.status, 200);
      await execute(`UPDATE users SET "role" = $2, "updatedAt" = clock_timestamp() AT TIME ZONE 'UTC' WHERE "email" = $1`, [adminEmail, 'USER']);
      assert.equal((await admin.request('/api/bookings')).response.status, 403);
      await execute(`UPDATE users SET "isActive" = $2, "updatedAt" = clock_timestamp() AT TIME ZONE 'UTC' WHERE "email" = $1`, [adminEmail, false]);
      assert.equal((await admin.request('/api/auth/me')).response.status, 401);
      assert.equal((await clients().login(adminEmail, password)).response.status, 401);
    });
    await t.test('changing password checks the old password and revokes both existing sessions', async () => {
      assert.equal((await member.request('/api/auth/change-password', 'POST', { currentPassword: 'incorrect', newPassword: 'NewPassword123!' })).response.status, 400);
      assert.equal((await member.request('/api/auth/change-password', 'POST', { currentPassword: password, newPassword: password })).response.status, 400);
      const changed = await member.request('/api/auth/change-password', 'POST', { currentPassword: password, newPassword: 'NewPassword123!' });
      assert.equal(changed.response.status, 200);
      assert.equal((await member.request('/api/auth/me')).response.status, 401);
      assert.equal((await otherDevice.request('/api/auth/me')).response.status, 401);
      assert.equal((await member.request('/api/auth/session')).data.user, null);
      assert.equal((await member.login(email, password)).response.status, 401);
      assert.equal((await member.login(email, 'NewPassword123!')).response.status, 200);
      assert.equal((await member.request('/api/auth/me')).response.status, 200);
    });
    await t.test('logout clears the active session', async () => {
      assert.equal((await member.request('/api/auth/me')).response.status, 200);
      assert.equal((await member.request('/api/auth/logout', 'POST', {})).response.status, 200);
      assert.equal((await member.request('/api/auth/me')).response.status, 401);
    });
    await t.test('register-and-book hashes the guest password and assigns the booking owner', async () => {
      const car = await row('SELECT * FROM cars WHERE "isAvailable" = $1 AND "locationId" IS NOT NULL AND starts_with("id", $2) AND NOT EXISTS (SELECT 1 FROM bookings WHERE "carId" = cars.id) LIMIT 1', [true, 'seed-']);
      const result = await anonymous.request('/api/bookings', 'POST', {
        carId: car.id, startDateTime: '2026-12-01T10:00:00Z', endDateTime: '2026-12-01T12:00:00Z',
        registerUser: { email: guestEmail, name: 'Test Guest', password },
      });
      assert.equal(result.response.status, 201);
      assert.equal(result.data.data.user.email, guestEmail);
      assert.equal(result.data.data.source, 'REGISTER_AND_BOOK');
      const guest = await row('SELECT * FROM users WHERE "email" = $1', [guestEmail]);
      assert.equal(await verifyPassword(password, guest.password), true);
      assert.equal((await anonymous.login(guestEmail, password)).response.status, 200);
      const booked = await anonymous.request('/api/bookings', 'POST', {
        carId: car.id, startDateTime: '2026-12-02T10:00:00Z', endDateTime: '2026-12-02T12:00:00Z',
      });
      assert.equal(booked.response.status, 201);
      assert.equal(booked.data.data.userId, guest.id);
      assert.equal(booked.data.data.source, 'EXISTING_MEMBER');
    });
    await t.test('sensitive endpoints reject excessive requests with 429', async () => {
      const limitedServer = createApp().listen(0, '127.0.0.1');
      await once(limitedServer, 'listening');
      try {
        const url = `http://127.0.0.1:${(limitedServer.address() as AddressInfo).port}/api/auth/register`;
        for (let i = 0; i < 30; i++) {
          const response = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
          assert.equal(response.status, 400);
          await response.text();
        }
        const blocked = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
        assert.equal(blocked.status, 429);
        assert.ok(blocked.headers.has('retry-after'));
        await blocked.text();
      } finally {
        limitedServer.close();
        await once(limitedServer, 'close');
      }
    });
  } finally {
    // Delete only accounts unique to this test run and their bookings.
    const testUsers = await rows('SELECT "id" FROM users WHERE "email" = ANY($1::text[])', [[email, adminEmail, guestEmail]]);
    const ids = testUsers.map((user) => user.id);
    await execute('DELETE FROM bookings WHERE "userId" = ANY($1::text[])', [ids]);
    await execute('DELETE FROM users WHERE "id" = ANY($1::text[])', [ids]);
    server.close();
    await once(server, 'close');
    await closeDatabasePool();
  }
});
