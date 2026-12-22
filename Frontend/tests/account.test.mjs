import test from 'node:test';
import assert from 'node:assert/strict';
import { api, ApiError, currentMember, signIn, signOut } from '../src/lib/account.ts';

function mockFetch(handler) {
  const original = globalThis.fetch;
  globalThis.fetch = handler;
  return () => {
    globalThis.fetch = original;
  };
}

test('api sends GET for undefined body and POST with JSON for defined body', async () => {
  const calls = [];
  const restore = mockFetch(async (url, init) => {
    calls.push({ url, init });
    return new Response(JSON.stringify({ success: true, user: { id: '1', name: 'A', email: 'a@b.c', role: 'USER' } }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  });

  try {
    const member = await currentMember();
    assert.equal(member?.id, '1');
    assert.equal(calls[0].url, '/api/auth/session');
    assert.equal(calls[0].init.method, 'GET');
    assert.equal(calls[0].init.body, undefined);

    const signedIn = await signIn('a@b.c', 'secret', 'admin');
    assert.equal(signedIn.email, 'a@b.c');
    assert.equal(calls[1].url, '/api/auth/login');
    assert.equal(calls[1].init.method, 'POST');
    assert.deepEqual(JSON.parse(calls[1].init.body), { email: 'a@b.c', password: 'secret', scope: 'admin' });

    await signOut();
    assert.equal(calls[2].url, '/api/auth/logout');
    assert.equal(calls[2].init.method, 'POST');
    assert.equal(calls[2].init.body, '{}');
  } finally {
    restore();
  }
});

test('api throws ApiError with status 0 when fetch rejects', async () => {
  const restore = mockFetch(async () => {
    throw new TypeError('network failure');
  });

  try {
    await assert.rejects(
      () => api('/api/auth/session'),
      (err) => err instanceof ApiError && err.status === 0 && err.message.includes('เชื่อมต่อระบบไม่สำเร็จ'),
    );
  } finally {
    restore();
  }
});

test('api maps specific backend messages and context-aware HTTP status errors', async () => {
  const cases = [
    { path: '/api/auth/login', status: 401, body: { success: false }, expected: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' },
    { path: '/api/bookings', status: 401, body: { success: false }, expected: 'กรุณาเข้าสู่ระบบอีกครั้ง แล้วกดยืนยันจอง' },
    { path: '/api/auth/register', status: 409, body: { success: false }, expected: 'อีเมลนี้มีบัญชีแล้ว กรุณาเข้าสู่ระบบ' },
    { path: '/api/bookings', status: 409, body: { success: false }, expected: 'ข้อมูลซ้ำ หรือรถไม่ว่างในช่วงเวลาที่เลือก กรุณาตรวจสอบอีกครั้ง' },
    { path: '/api/bookings', status: 409, body: { success: false, message: 'PRICE_CHANGED' }, expected: 'ราคาเปลี่ยนแปลงแล้ว กรุณาตรวจสอบราคาใหม่ก่อนยืนยันอีกครั้ง' },
    { path: '/api/bookings', status: 409, body: { success: false, message: 'CAR_CHANGED' }, expected: 'ข้อมูลรถมีการเปลี่ยนแปลง กรุณาค้นหาใหม่' },
    { path: '/api/bookings', status: 429, body: { success: false }, expected: 'ทำรายการบ่อยเกินไป กรุณารอสักครู่แล้วลองอีกครั้ง' },
    { path: '/api/bookings', status: 500, body: { success: false }, expected: 'ทำรายการไม่สำเร็จ กรุณาลองอีกครั้ง' },
  ];

  for (const c of cases) {
    const restore = mockFetch(async () => new Response(JSON.stringify(c.body), { status: c.status }));
    try {
      await assert.rejects(
        () => api(c.path, {}),
        (err) => err instanceof ApiError && err.status === c.status && err.message === c.expected,
      );
    } finally {
      restore();
    }
  }
});

test('api throws ApiError even on HTTP 200 when payload has success: false', async () => {
  const restore = mockFetch(async () =>
    new Response(JSON.stringify({ success: false, message: 'Pickup must be in the future' }), { status: 200 }),
  );

  try {
    await assert.rejects(
      () => api('/api/bookings', {}),
      (err) => err instanceof ApiError && err.status === 200 && err.message === 'กรุณาเลือกวันและเวลารับรถในอนาคต',
    );
  } finally {
    restore();
  }
});
