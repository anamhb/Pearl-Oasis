import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ORDERS_STORAGE_KEY,
  BOOKINGS_STORAGE_KEY,
  createFrontendOrder,
  createFrontendBooking,
  getSavedOrders,
  getSavedBookings,
  validateOrderInput,
  validateBookingInput,
} from './frontendSubmissions.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    removeItem(key) {
      map.delete(key);
    },
  };
}

test('validateOrderInput rejects missing delivery fields and empty cart', () => {
  const errors = validateOrderInput({
    fulfillmentType: 'delivery',
    customerName: '',
    phoneNumber: '123',
    streetAddress: '',
    postalCode: '',
    city: '',
    items: [],
  });

  assert.ok(errors.items);
  assert.ok(errors.customerName);
  assert.ok(errors.phoneNumber);
  assert.ok(errors.streetAddress);
  assert.ok(errors.postalCode);
  assert.ok(errors.city);
});

test('createFrontendOrder generates strictly incremental ORD-000001, ORD-000002 references and never repeats', () => {
  const storage = createMemoryStorage();
  const samplePayload = {
    displayDate: 'Today (Fri, 20 Nov)',
    displayTime: 'ASAP (30–45 mins)',
    fulfillmentType: 'delivery',
    customer: {
      name: 'Tariq Khattak',
      phone: '+92 332 7515538',
      notes: 'Less spicy',
      address: {
        street: 'House 12, Sector 4 KDA',
        floor: 'Ground',
        doorbell: 'Khattak',
        postalCode: '26000',
        city: 'Kohat',
      },
    },
    items: [
      {
        cartItemId: 'item-1',
        name: 'Chicken Karahi',
        variation: 'Half',
        quantity: 1,
        unitPrice: 1190,
        totalPrice: 1190,
        specialNotes: 'Extra ginger',
      },
    ],
    subtotal: 1190,
    deliveryFee: 150,
    grandTotal: 1340,
  };

  const first = createFrontendOrder(samplePayload, storage);
  const second = createFrontendOrder(samplePayload, storage);
  const third = createFrontendOrder(samplePayload, storage);

  assert.equal(first.ok, true);
  assert.equal(second.ok, true);
  assert.equal(third.ok, true);
  assert.equal(first.order.orderId, 'ORD-000001');
  assert.equal(second.order.orderId, 'ORD-000002');
  assert.equal(third.order.orderId, 'ORD-000003');
  assert.ok(first.order.whatsappUrl.startsWith('https://wa.me/'));
  assert.ok(first.order.summaryText.includes('Order ORD-000001'));
  assert.ok(first.order.summaryText.includes('Chicken Karahi (Half) x 1 = Rs. 1,190'));
  assert.ok(first.order.summaryText.includes('House 12, Sector 4 KDA'));

  const saved = getSavedOrders(storage);
  assert.equal(saved.length, 3);
  assert.equal(saved[0].orderId, 'ORD-000003');
  assert.equal(JSON.parse(storage.getItem(ORDERS_STORAGE_KEY)).length, 3);
});

test('createFrontendOrder continues monotonically past any existing legacy order history', () => {
  const storage = createMemoryStorage();
  storage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([{ orderId: 'ORD-000005' }]));

  const next = createFrontendOrder(
    {
      displayDate: 'Today (Fri, 20 Nov)',
      displayTime: 'ASAP (30–45 mins)',
      fulfillmentType: 'pickup',
      customer: { name: 'Anma', phone: '03327515538', notes: '' },
      items: [{ name: 'Roghni Naan', quantity: 2, unitPrice: 150, totalPrice: 300 }],
      subtotal: 300,
      deliveryFee: 0,
      grandTotal: 300,
    },
    storage
  );

  assert.equal(next.ok, true);
  assert.equal(next.order.orderId, 'ORD-000006');
});

test('validateBookingInput rejects invalid guest count and short phone', () => {
  const errors = validateBookingInput({
    totalGuests: 0,
    date: '',
    time: '',
    name: 'A',
    phone: '12345',
  });

  assert.ok(errors.guests);
  assert.ok(errors.date);
  assert.ok(errors.time);
  assert.ok(errors.name);
  assert.ok(errors.phone);
});

test('createFrontendBooking generates strictly incremental BK-000001, BK-000002 references and WhatsApp links', () => {
  const storage = createMemoryStorage();

  const wizardBooking = createFrontendBooking(
    {
      bookingDate: 'Friday, 20 November 2026',
      displayTime: '8:00 PM (Dinner)',
      totalGuests: 6,
      composition: { kids: 2, male: 2, female: 2 },
      customer: {
        name: 'Asad Khattak',
        phone: '03327515538',
        specialRequests: 'Family hall please',
      },
      source: 'book-a-table',
    },
    storage
  );

  const modalBooking = createFrontendBooking(
    {
      bookingDate: '2026-11-21',
      displayTime: '20:00',
      totalGuests: 4,
      hallPreference: 'Family Hall',
      customer: {
        name: 'Ayesha Khan',
        phone: '+923001234567',
        specialRequests: '',
      },
      source: 'reservation-modal',
    },
    storage
  );

  assert.equal(wizardBooking.ok, true);
  assert.equal(modalBooking.ok, true);
  assert.equal(wizardBooking.booking.referenceNumber, 'BK-000001');
  assert.equal(modalBooking.booking.referenceNumber, 'BK-000002');
  assert.ok(wizardBooking.booking.whatsappUrl.startsWith('https://wa.me/'));
  assert.ok(wizardBooking.booking.summaryText.includes('Ref: BK-000001'));
  assert.ok(wizardBooking.booking.summaryText.includes('Kids: 2'));
  assert.ok(modalBooking.booking.summaryText.includes('Preferred Seating: Family Hall'));

  const saved = getSavedBookings(storage);
  assert.equal(saved.length, 2);
  assert.equal(JSON.parse(storage.getItem(BOOKINGS_STORAGE_KEY)).length, 2);
});

test('createFrontendOrder and createFrontendBooking include selected branch context and WhatsApp routing', () => {
  const storage = createMemoryStorage();
  const branch = {
    id: 'kohat-cantonment',
    name: 'Kohat Cantonment Branch',
    shortName: 'Kohat Cantonment',
    city: 'Kohat',
    phone: '+92 332 5230006',
    whatsapp: '+923325230006',
  };

  const orderResult = createFrontendOrder(
    {
      displayDate: 'Today',
      displayTime: 'ASAP',
      fulfillmentType: 'pickup',
      customer: { name: 'Bilal Ahmad', phone: '03325230006', notes: '' },
      items: [{ name: 'Chicken Karahi', quantity: 1, unitPrice: 1190, totalPrice: 1190 }],
      subtotal: 1190,
      deliveryFee: 0,
      grandTotal: 1190,
      branch,
    },
    storage
  );

  assert.equal(orderResult.ok, true);
  assert.equal(orderResult.order.branch.id, 'kohat-cantonment');
  assert.ok(orderResult.order.summaryText.includes('*Branch:* Kohat Cantonment Branch'));
  assert.ok(orderResult.order.whatsappUrl.startsWith('https://wa.me/923325230006?text='));

  const bookingResult = createFrontendBooking(
    {
      bookingDate: 'Saturday, 21 November 2026',
      displayTime: '7:30 PM (Dinner)',
      totalGuests: 4,
      customer: { name: 'Sana Ullah', phone: '03325230006', specialRequests: '' },
      branch,
      source: 'book-a-table',
    },
    storage
  );

  assert.equal(bookingResult.ok, true);
  assert.equal(bookingResult.booking.branch.id, 'kohat-cantonment');
  assert.ok(bookingResult.booking.summaryText.includes('- Branch: Kohat Cantonment Branch'));
  assert.ok(bookingResult.booking.whatsappUrl.startsWith('https://wa.me/923325230006?text='));
});

