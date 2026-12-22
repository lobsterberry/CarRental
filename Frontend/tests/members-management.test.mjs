import test from 'node:test';
import assert from 'node:assert/strict';
import { ApiError } from '../src/lib/account.ts';
import { memberRequest, memberMoney, memberDate, membersCsv } from '../src/lib/members-management.ts';

function mockFetch(handler) {
  const original = globalThis.fetch;
  globalThis.fetch = handler;
  return () => {
    globalThis.fetch = original;
  };
}

test('memberRequest calls /api/admin/members and maps HTTP errors', async () => {
  let capturedUrl = '';
  const restoreOk = mockFetch(async (url) => {
    capturedUrl = url;
    return new Response(JSON.stringify({ success: true, data: [] }), { status: 200 });
  });

  try {
    const ok = await memberRequest('?page=2');
    assert.equal(ok.success, true);
    assert.equal(capturedUrl, '/api/admin/members?page=2');
  } finally {
    restoreOk();
  }

  const restoreErr = mockFetch(async () => new Response(JSON.stringify({ success: false }), { status: 404 }));
  try {
    await assert.rejects(
      () => memberRequest('/missing'),
      (err) => err instanceof ApiError && err.status === 404 && err.message === 'ไม่พบสมาชิก กรุณาโหลดข้อมูลใหม่',
    );
  } finally {
    restoreErr();
  }
});

test('membersCsv exports UTF-8 BOM, neutralizes spreadsheet formulas, and escapes quotes', () => {
  const csv = membersCsv([
    {
      id: 'm1',
      name: '=cmd|"calc"',
      email: 'admin@CarRental.example',
      phoneNumber: '+66812345678',
      firstName: null,
      lastName: null,
      role: 'ADMIN',
      isActive: true,
      createdAt: '2026-01-15T08:00:00.000Z',
      updatedAt: '2026-01-15T08:00:00.000Z',
      bookingCount: 3,
      totalSpend: '4500',
    },
    {
      id: 'm2',
      name: 'Somchai "Test"',
      email: 'somchai@CarRental.example',
      phoneNumber: null,
      firstName: null,
      lastName: null,
      role: 'USER',
      isActive: false,
      createdAt: '2026-02-01T08:00:00.000Z',
      updatedAt: '2026-02-01T08:00:00.000Z',
      bookingCount: 0,
      totalSpend: '0',
    },
  ]);

  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('"\'=cmd|""calc"""'));
  assert.ok(csv.includes('"\'+66812345678"'));
  assert.ok(csv.includes('"Somchai ""Test"""'));
  assert.ok(csv.includes('"เปิดใช้งาน"'));
  assert.ok(csv.includes('"ระงับบัญชี"'));
});

test('memberMoney and memberDate format currency and Bangkok dates', () => {
  assert.ok(memberMoney('1234.5').includes('1,234.5'));
  assert.ok(memberDate('2026-01-15T00:00:00.000Z').length > 0);
});
