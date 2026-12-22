import test from 'node:test';
import assert from 'node:assert/strict';
import { ApiError } from '../src/lib/account.ts';
import { bookingRequest } from '../src/lib/bookings-management.ts';

function mockFetch(handler) {
  const original = globalThis.fetch;
  globalThis.fetch = handler;
  return () => {
    globalThis.fetch = original;
  };
}

test('bookingRequest prefixes /api/bookings and returns parsed JSON on success', async () => {
  let captured = null;
  const restore = mockFetch(async (url, init) => {
    captured = { url, init };
    return new Response(JSON.stringify({ success: true, data: [{ id: 'b1' }] }), { status: 200 });
  });

  try {
    const res = await bookingRequest('/b1/status', 'PATCH', { status: 'APPROVED' });
    assert.equal(res.success, true);
    assert.equal(captured.url, '/api/bookings/b1/status');
    assert.equal(captured.init.method, 'PATCH');
    assert.deepEqual(JSON.parse(captured.init.body), { status: 'APPROVED' });
  } finally {
    restore();
  }
});

test('bookingRequest maps network errors, specific conflict codes, and HTTP statuses', async () => {
  {
    const restore = mockFetch(async () => {
      throw new Error('offline');
    });
    try {
      await assert.rejects(
        () => bookingRequest(),
        (err) => err instanceof ApiError && err.status === 0 && err.message.includes('เชื่อมต่อระบบไม่สำเร็จ'),
      );
    } finally {
      restore();
    }
  }

  const cases = [
    { status: 409, body: { success: false, message: 'BOOKING_CHANGED' }, expected: 'รายการนี้ถูกแก้ไขแล้ว กรุณาปิดหน้าต่างและรีเฟรชข้อมูลก่อนพิจารณาอีกครั้ง' },
    { status: 409, body: { success: false, message: 'SCHEDULE_CONFLICT' }, expected: 'ตารางรถหรือสถานะรถไม่พร้อมสำหรับรายการนี้ กรุณาตรวจสอบตารางรถและรีเฟรชข้อมูล' },
    { status: 400, body: { success: false, message: 'INVALID_TRANSITION' }, expected: 'ไม่สามารถเปลี่ยนเป็นสถานะนี้ได้ กรุณาตรวจสอบสถานะและกำหนดคืนรถอีกครั้ง' },
    { status: 403, body: { success: false }, expected: 'บัญชีนี้ไม่มีสิทธิ์ผู้ดูแลระบบ' },
    { status: 404, body: { success: false }, expected: 'ไม่พบรายการจอง กรุณาโหลดข้อมูลใหม่' },
  ];

  for (const c of cases) {
    const restore = mockFetch(async () => new Response(JSON.stringify(c.body), { status: c.status }));
    try {
      await assert.rejects(
        () => bookingRequest('/b1/status', 'PATCH', {}),
        (err) => err instanceof ApiError && err.status === c.status && err.message === c.expected,
      );
    } finally {
      restore();
    }
  }
});
