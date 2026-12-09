/**
 * Pearl Oasis — Frontend-Only Order & Table Booking Helpers
 *
 * Pure client-side validation, strictly incremental reference IDs
 * (ORD-000001, ORD-000002... / BK-000001, BK-000002...),
 * browser localStorage persistence, and direct WhatsApp handoff builders.
 * Zero backend API or database server required.
 */

export const ORDERS_STORAGE_KEY = 'pearl_oasis_orders';
export const BOOKINGS_STORAGE_KEY = 'pearl_oasis_bookings';
const SEQUENCE_STORAGE_KEY = 'pearl_oasis_local_seq';
const MAX_SAVED_RECORDS = 50;
const DEFAULT_WHATSAPP = '+923327515538';
const DEFAULT_PHONE_DISPLAY = '+92 332 7515538';

const ENV_WHATSAPP =
  typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_WHATSAPP_NUMBER
    ? import.meta.env.VITE_WHATSAPP_NUMBER
    : '';

export const RESTAURANT_WHATSAPP_RAW = ENV_WHATSAPP || DEFAULT_WHATSAPP;
export const RESTAURANT_WHATSAPP_DIGITS = RESTAURANT_WHATSAPP_RAW.replace(/[^0-9]/g, '');
export const RESTAURANT_PHONE_DISPLAY = DEFAULT_PHONE_DISPLAY;
export const RESTAURANT_PHONE_HREF = `tel:+${RESTAURANT_WHATSAPP_DIGITS}`;

// In-memory monotonic floor so IDs never repeat even if localStorage is unavailable
const inMemorySequence = {
  order: 0,
  booking: 0,
};

function getStorage(customStorage) {
  if (customStorage) return customStorage;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

function parseReferenceNumber(ref, prefix) {
  if (typeof ref !== 'string') return 0;
  const match = new RegExp(`^${prefix}-(\\d+)$`).exec(ref.trim());
  if (!match) return 0;
  const num = Number.parseInt(match[1], 10);
  return Number.isSafeInteger(num) && num > 0 ? num : 0;
}

function getMaxExistingSequence(kind, storage) {
  const store = getStorage(storage);
  if (!store) return 0;

  const isBooking = kind === 'booking';
  const prefix = isBooking ? 'BK' : 'ORD';
  const storageKey = isBooking ? BOOKINGS_STORAGE_KEY : ORDERS_STORAGE_KEY;
  const fieldName = isBooking ? 'referenceNumber' : 'orderId';

  let maxNum = 0;
  try {
    const raw = store.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) {
      for (const entry of parsed) {
        const num = parseReferenceNumber(entry?.[fieldName], prefix);
        if (num > maxNum) maxNum = num;
      }
    }
  } catch {
    // Ignore malformed legacy entries
  }
  return maxNum;
}

function nextLocalSequence(kind, storage) {
  const key = kind === 'booking' ? 'booking' : 'order';
  const store = getStorage(storage);
  const usingCustomStorage = Boolean(customStorageProvided(storage));

  let storedCounter = 0;
  let seqMap = {};

  if (store) {
    try {
      const raw = store.getItem(SEQUENCE_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      if (parsed && typeof parsed === 'object') {
        seqMap = parsed;
        if (Number.isSafeInteger(parsed[key]) && parsed[key] > 0) {
          storedCounter = parsed[key];
        }
      }
    } catch {
      seqMap = {};
    }
  }

  const maxFromHistory = getMaxExistingSequence(key, store);
  const memoryFloor = usingCustomStorage ? 0 : inMemorySequence[key];
  const next = Math.max(storedCounter, maxFromHistory, memoryFloor) + 1;

  if (!usingCustomStorage) {
    inMemorySequence[key] = next;
  }

  if (store) {
    try {
      seqMap[key] = next;
      store.setItem(SEQUENCE_STORAGE_KEY, JSON.stringify(seqMap));
    } catch {
      // Fall back to in-memory counter if storage is full or disabled
    }
  }

  return next;
}

function customStorageProvided(storage) {
  return storage !== undefined && storage !== null;
}

/**
 * Generates strictly incremental, non-repeating 6-digit reference IDs:
 *   Orders:   ORD-000001, ORD-000002, ORD-000003, ...
 *   Bookings: BK-000001,  BK-000002,  BK-000003, ...
 */
export function generateIncrementalReference(kind, storage) {
  const prefix = kind === 'booking' ? 'BK' : 'ORD';
  const next = nextLocalSequence(kind, storage);
  return `${prefix}-${String(next).padStart(6, '0')}`;
}

export function buildWhatsAppUrl(message, whatsappDigits = RESTAURANT_WHATSAPP_DIGITS) {
  const cleanDigits = String(whatsappDigits || RESTAURANT_WHATSAPP_DIGITS).replace(/[^0-9]/g, '');
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
}

/**
 * Opens the Pearl Oasis WhatsApp URL in a new tab directly inside a synchronous
 * user interaction (button click / form submit) using an anchor element so the
 * website remains open on the confirmation dialog without relying on window.open.
 */
export function openExternalWhatsApp(url) {
  if (typeof document === 'undefined' || !url) return false;
  try {
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch {
    return false;
  }
}

export function validateOrderInput({
  fulfillmentType,
  customerName,
  phoneNumber,
  streetAddress,
  postalCode,
  city,
  items,
}) {
  const errors = {};

  if (!Array.isArray(items) || items.length === 0) {
    errors.items = 'Please add at least one menu item to your order.';
  }

  if (!String(customerName || '').trim()) {
    errors.customerName = 'Please enter your full name.';
  }

  const cleanPhone = String(phoneNumber || '').replace(/[\s\-()]/g, '');
  if (!cleanPhone) {
    errors.phoneNumber = 'Please enter your phone number.';
  } else if (cleanPhone.length < 8) {
    errors.phoneNumber = 'Please enter a valid contact number.';
  }

  if (fulfillmentType === 'delivery') {
    if (!String(streetAddress || '').trim()) {
      errors.streetAddress = 'Street address is required for delivery.';
    }
    if (!String(postalCode || '').trim()) {
      errors.postalCode = 'Postal code is required.';
    }
    if (!String(city || '').trim()) {
      errors.city = 'Town / City is required.';
    }
  }

  return errors;
}

export function validateBookingInput({ totalGuests, date, time, name, phone }) {
  const errors = {};
  const guestCount = Number(totalGuests);

  if (!Number.isFinite(guestCount) || guestCount < 1 || guestCount > 30) {
    errors.guests = 'Please select between 1 and 30 guests.';
  }

  if (!String(date || '').trim()) {
    errors.date = 'Please choose a reservation date.';
  }

  if (!String(time || '').trim()) {
    errors.time = 'Please choose a dining time.';
  }

  if (!String(name || '').trim() || String(name).trim().length < 2) {
    errors.name = 'Please provide your full name.';
  }

  const cleanPhone = String(phone || '').replace(/[\s\-()]/g, '');
  if (!cleanPhone || cleanPhone.length < 9) {
    errors.phone = 'Please provide a valid phone number (at least 9–11 digits).';
  }

  return errors;
}

export function formatOrderMessage(order) {
  const branchLocation = order.branch?.shortName || order.branch?.city || 'Kohat';
  let msg = `*Pearl Oasis ${branchLocation} — Order ${order.orderId}*\n\n`;
  if (order.branch?.name) {
    msg += `*Branch:* ${order.branch.name}\n`;
  }
  msg += `*Customer:* ${order.customer.name}\n`;
  msg += `*Contact:* ${order.customer.phone}\n`;
  msg += `*Fulfillment:* ${order.fulfillmentType === 'pickup' ? 'Pickup' : 'Cash on Delivery (COD)'}\n`;
  msg += `*Scheduled:* ${order.displayDate} · ${order.displayTime}\n`;

  if (order.fulfillmentType === 'delivery' && order.customer.address) {
    msg += `*Delivery Address:*\n${order.customer.address.street}`;
    if (order.customer.address.floor) msg += `, Floor: ${order.customer.address.floor}`;
    if (order.customer.address.doorbell) msg += `, Doorbell: ${order.customer.address.doorbell}`;
    msg += `\n${order.customer.address.city} (${order.customer.address.postalCode})\n`;
  }

  msg += `\n*Order Items:*\n`;
  order.items.forEach((item, idx) => {
    msg += `${idx + 1}. ${item.name}`;
    if (item.variation) msg += ` (${item.variation})`;
    msg += ` x ${item.quantity} = Rs. ${Number(item.totalPrice || 0).toLocaleString()}\n`;
    if (item.specialNotes) msg += `   _Note: ${item.specialNotes}_\n`;
  });

  msg += `\n*Subtotal:* Rs. ${Number(order.subtotal || 0).toLocaleString()}`;
  if (order.deliveryFee > 0) {
    msg += `\n*Delivery Fee:* Rs. ${Number(order.deliveryFee).toLocaleString()}`;
  }
  msg += `\n*Grand Total:* Rs. ${Number(order.grandTotal || 0).toLocaleString()}\n`;

  if (order.customer.notes) {
    msg += `\n*Special Instructions:* ${order.customer.notes}\n`;
  }

  msg += `\nPlease confirm receipt and preparation time. Thank you!`;
  return msg;
}

export function formatBookingMessage(booking) {
  let msg = `Hello! I would like to request a table reservation.\n\n`;
  msg += `Booking Details (Ref: ${booking.referenceNumber}):\n`;
  if (booking.branch?.name) {
    msg += `- Branch: ${booking.branch.name}\n`;
  }
  msg += `- Guests: ${booking.totalGuests}\n`;

  if (booking.composition) {
    msg += `- Kids: ${booking.composition.kids}\n`;
    msg += `- Male: ${booking.composition.male}\n`;
    msg += `- Female: ${booking.composition.female}\n`;
  }

  if (booking.hallPreference) {
    msg += `- Preferred Seating: ${booking.hallPreference}\n`;
  }

  msg += `- Date: ${booking.bookingDate}\n`;
  msg += `- Time: ${booking.displayTime}\n\n`;
  msg += `Customer Details:\n`;
  msg += `- Name: ${booking.customer.name}\n`;
  msg += `- Phone: ${booking.customer.phone}\n`;

  if (booking.customer.specialRequests) {
    msg += `\nSpecial Requests:\n${booking.customer.specialRequests}\n`;
  }

  msg += `\nThank you!`;
  return msg;
}

function saveRecordToStorage(key, record, storage) {
  const store = getStorage(storage);
  if (!store) return false;

  try {
    const raw = store.getItem(key);
    const existing = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(existing) ? existing : [];
    list.unshift(record);
    store.setItem(key, JSON.stringify(list.slice(0, MAX_SAVED_RECORDS)));
    return true;
  } catch {
    return false;
  }
}

export function getSavedOrders(storage) {
  const store = getStorage(storage);
  if (!store) return [];
  try {
    const parsed = JSON.parse(store.getItem(ORDERS_STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getSavedBookings(storage) {
  const store = getStorage(storage);
  if (!store) return [];
  try {
    const parsed = JSON.parse(store.getItem(BOOKINGS_STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function createFrontendOrder(payload, storage) {
  const fulfillmentType = payload.fulfillmentType === 'delivery' ? 'delivery' : 'pickup';
  const items = Array.isArray(payload.items) ? payload.items : [];
  const address = payload.customer?.address;

  const errors = validateOrderInput({
    fulfillmentType,
    customerName: payload.customer?.name,
    phoneNumber: payload.customer?.phone,
    streetAddress: address?.street,
    postalCode: address?.postalCode,
    city: address?.city,
    items,
  });

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  const orderId = generateIncrementalReference('order', storage);
  const itemCount = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

  const order = {
    orderId,
    createdAt: new Date().toISOString(),
    status: 'prepared_for_whatsapp',
    storageScope: 'local_device',
    displayDate: String(payload.displayDate || ''),
    displayTime: String(payload.displayTime || ''),
    fulfillmentType,
    customer: {
      name: String(payload.customer.name).trim(),
      phone: String(payload.customer.phone).trim(),
      notes: String(payload.customer.notes || '').trim(),
      ...(fulfillmentType === 'delivery' && address
        ? {
            address: {
              street: String(address.street || '').trim(),
              floor: String(address.floor || '').trim(),
              doorbell: String(address.doorbell || '').trim(),
              postalCode: String(address.postalCode || '').trim(),
              city: String(address.city || '').trim(),
            },
          }
        : {}),
    },
    items: items.map((item) => ({ ...item })),
    itemCount,
    subtotal: Number(payload.subtotal) || 0,
    deliveryFee: Number(payload.deliveryFee) || 0,
    grandTotal: Number(payload.grandTotal) || 0,
    ...(payload.branch?.name
      ? {
          branch: {
            id: String(payload.branch.id || ''),
            name: String(payload.branch.name),
            shortName: String(payload.branch.shortName || payload.branch.name),
            city: String(payload.branch.city || ''),
            phone: String(payload.branch.phone || ''),
          },
        }
      : {}),
  };

  const summaryText = formatOrderMessage(order);
  const whatsappUrl = buildWhatsAppUrl(
    summaryText,
    payload.branch?.whatsapp || RESTAURANT_WHATSAPP_DIGITS
  );
  const savedLocally = saveRecordToStorage(ORDERS_STORAGE_KEY, order, storage);

  return {
    ok: true,
    order: {
      ...order,
      summaryText,
      whatsappUrl,
      savedLocally,
    },
  };
}

export function createFrontendBooking(payload, storage) {
  const errors = validateBookingInput({
    totalGuests: payload.totalGuests,
    date: payload.bookingDate,
    time: payload.displayTime,
    name: payload.customer?.name,
    phone: payload.customer?.phone,
  });

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  const referenceNumber = generateIncrementalReference('booking', storage);

  const booking = {
    referenceNumber,
    createdAt: new Date().toISOString(),
    status: 'prepared_for_whatsapp',
    storageScope: 'local_device',
    source: payload.source || 'book-a-table',
    bookingDate: String(payload.bookingDate).trim(),
    displayTime: String(payload.displayTime).trim(),
    totalGuests: Number(payload.totalGuests),
    ...(payload.composition ? { composition: { ...payload.composition } } : {}),
    ...(payload.hallPreference ? { hallPreference: String(payload.hallPreference).trim() } : {}),
    ...(payload.branch?.name
      ? {
          branch: {
            id: String(payload.branch.id || ''),
            name: String(payload.branch.name),
            shortName: String(payload.branch.shortName || payload.branch.name),
            city: String(payload.branch.city || ''),
            phone: String(payload.branch.phone || ''),
          },
        }
      : {}),
    customer: {
      name: String(payload.customer.name).trim(),
      phone: String(payload.customer.phone).trim(),
      specialRequests: String(payload.customer.specialRequests || '').trim(),
    },
  };

  const summaryText = formatBookingMessage(booking);
  const whatsappUrl = buildWhatsAppUrl(
    summaryText,
    payload.branch?.whatsapp || RESTAURANT_WHATSAPP_DIGITS
  );
  const savedLocally = saveRecordToStorage(BOOKINGS_STORAGE_KEY, booking, storage);

  return {
    ok: true,
    booking: {
      ...booking,
      summaryText,
      whatsappUrl,
      savedLocally,
    },
  };
}
