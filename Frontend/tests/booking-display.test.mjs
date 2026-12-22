import test from 'node:test';
import assert from 'node:assert/strict';
import {
  bookingSnapshot,
  bookingCarName,
  bookingMoney,
  bookingDate,
  bookingBranch,
} from '../src/lib/booking-display.ts';

const baseBooking = {
  timeZone: 'Asia/Bangkok',
  carSnapshot: {
    brand: 'Toyota',
    model: 'Yaris Cross',
    pickupLocationName: 'สุวรรณภูมิ (BKK)',
    pickupTimeZone: 'Asia/Bangkok',
  },
  car: { brand: 'FallbackBrand', model: 'FallbackModel' },
  pickupLocation: { name: 'Suvarnabhumi', nameTh: 'สนามบินสุวรรณภูมิ', timeZone: 'Asia/Bangkok' },
  dropoffLocation: { name: 'Narita', nameTh: 'สนามบินนาริตะ', timeZone: 'Asia/Tokyo' },
};

test('bookingSnapshot returns string snapshot values and falls back for missing or empty values', () => {
  assert.equal(bookingSnapshot(baseBooking, 'brand'), 'Toyota');
  assert.equal(bookingSnapshot({ carSnapshot: { brand: '' } }, 'brand', 'N/A'), 'N/A');
  assert.equal(bookingSnapshot({ carSnapshot: { year: 2026 } }, 'year'), '—');
  assert.equal(bookingSnapshot({ carSnapshot: null }, 'brand', 'Fallback'), 'Fallback');
});

test('bookingCarName prefers snapshot brand and model over live car record', () => {
  assert.equal(bookingCarName(baseBooking), 'Toyota Yaris Cross');
  assert.equal(bookingCarName({ carSnapshot: null, car: baseBooking.car }), 'FallbackBrand FallbackModel');
});

test('bookingBranch resolves snapshot fields first, then location fields, then booking timezone', () => {
  assert.deepEqual(bookingBranch(baseBooking, 'pickup'), {
    name: 'สุวรรณภูมิ (BKK)',
    timeZone: 'Asia/Bangkok',
  });
  assert.deepEqual(bookingBranch(baseBooking, 'dropoff'), {
    name: 'สนามบินนาริตะ',
    timeZone: 'Asia/Tokyo',
  });
  assert.deepEqual(
    bookingBranch(
      { carSnapshot: null, pickupLocation: null, dropoffLocation: { name: 'DMK', nameTh: '', timeZone: '' }, timeZone: 'Asia/Bangkok' },
      'dropoff',
    ),
    { name: 'DMK', timeZone: 'Asia/Bangkok' },
  );
});

test('bookingMoney and bookingDate format currency and timezone-aware timestamps', () => {
  const money = bookingMoney('2500.5', 'THB');
  assert.ok(money.includes('2,500.5'));

  const tokyo = bookingDate('2026-06-15T00:30:00.000Z', 'Asia/Tokyo');
  const bangkok = bookingDate('2026-06-15T00:30:00.000Z', 'Asia/Bangkok');
  assert.ok(tokyo.includes('09:30'));
  assert.ok(bangkok.includes('07:30'));
});
