import {beforeEach, describe, expect, it, jest} from '@jest/globals';
import express from 'express';
import type {Express} from 'express';

const mockConfirmPayAtClinicBooking = jest.fn();
const mockValidateBookingDate = jest.fn();
const mockIsClinicOpen = jest.fn();
const mockGet = jest.fn();

jest.mock('../services/bookingService.js', () => ({
  confirmPayAtClinicBooking: (...args: unknown[]) =>
    mockConfirmPayAtClinicBooking(...args),
  createPendingBooking: jest.fn(),
  confirmBooking: jest.fn(),
  cancelBooking: jest.fn(),
}));

jest.mock('../utils/clinicSchedule.js', () => ({
  validateBookingDate: (...args: unknown[]) => mockValidateBookingDate(...args),
}));

jest.mock('../services/clinicService.js', () => ({
  isClinicOpen: (...args: unknown[]) => mockIsClinicOpen(...args),
  getClinicStatus: jest.fn(),
}));

jest.mock('../services/firebaseAdmin.js', () => ({
  db: {
    collection: () => ({
      doc: () => ({
        get: (...args: unknown[]) => mockGet(...args),
      }),
    }),
  },
}));

jest.mock('../utils/logger.js', () => ({
  logger: {
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  },
}));

import appointmentRouter from './appointmentRoutes.js';

async function withApp(): Promise<Express> {
  const app = express();
  app.use(express.json());
  app.use('/api/appointment', appointmentRouter);
  return app;
}

async function postJson(
  app: Express,
  path: string,
  body: Record<string, unknown>,
) {
  const server = app.listen(0);
  const address = server.address();
  if (!address || typeof address === 'string') {
    server.close();
    throw new Error('Failed to bind test server');
  }

  try {
    const response = await fetch(`http://127.0.0.1:${address.port}${path}`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(body),
    });
    const json = await response.json();
    return {status: response.status, json};
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close(err => (err ? reject(err) : resolve()));
    });
  }
}

describe('POST /api/appointment/book-pay-at-clinic', () => {
  beforeEach(() => {
    mockConfirmPayAtClinicBooking.mockReset();
    mockValidateBookingDate.mockReset();
    mockIsClinicOpen.mockReset();
    mockGet.mockReset();

    mockValidateBookingDate.mockReturnValue({isValid: true});
    mockIsClinicOpen.mockResolvedValue({isOpen: true});
    mockGet.mockResolvedValue({exists: false});
  });

  it('rejects invalid amount', async () => {
    const app = await withApp();
    const result = await postJson(app, '/api/appointment/book-pay-at-clinic', {
      date: '2026-09-03',
      name: 'A',
      gender: 'Male',
      age: 30,
      phone: '9876543210',
      amount: 400,
    });

    expect(result.status).toBe(400);
    expect(result.json).toEqual({
      success: false,
      error: 'Invalid amount',
    });
    expect(mockConfirmPayAtClinicBooking).not.toHaveBeenCalled();
  });

  it('creates a booking when validation passes', async () => {
    mockConfirmPayAtClinicBooking.mockResolvedValue({
      success: true,
      slotNumber: 1,
      date: '2026-09-03',
      name: 'A',
      orderId: 'clinic_1',
      paymentId: 'PAY_AT_CLINIC',
      booking: {
        slotNumber: 1,
        name: 'A',
        gender: 'Male',
        age: 30,
        phone: '9876543210',
        amount: 500,
        paymentId: 'PAY_AT_CLINIC',
        orderId: 'clinic_1',
        paymentMethod: 'pay_at_clinic',
        paymentStatus: 'pay_at_clinic',
        timestamp: '2026-09-01T00:00:00.000Z',
      },
    });

    const app = await withApp();
    const result = await postJson(app, '/api/appointment/book-pay-at-clinic', {
      date: '2026-09-03',
      name: 'A',
      gender: 'Male',
      age: 30,
      phone: '9876543210',
      amount: 500,
    });

    expect(result.status).toBe(200);
    expect(result.json.success).toBe(true);
    expect(result.json.booking.paymentStatus).toBe('pay_at_clinic');
    expect(mockConfirmPayAtClinicBooking).toHaveBeenCalledWith({
      date: '2026-09-03',
      name: 'A',
      gender: 'Male',
      age: 30,
      phone: '9876543210',
      amount: 500,
    });
  });

  it('returns CLINIC_CLOSED when admin closed bookings', async () => {
    mockIsClinicOpen.mockResolvedValue({
      isOpen: false,
      reason: 'Closed by admin',
    });

    const app = await withApp();
    const result = await postJson(app, '/api/appointment/book-pay-at-clinic', {
      date: '2026-09-03',
      name: 'A',
      gender: 'Male',
      age: 30,
      phone: '9876543210',
      amount: 500,
    });

    expect(result.status).toBe(400);
    expect(result.json).toEqual({
      success: false,
      error: 'Closed by admin',
      code: 'CLINIC_CLOSED',
    });
  });

  // Runs last: the booking limiter keeps its count for the whole file
  it('limits booking attempts per IP (10 per 30 minutes)', async () => {
    const app = await withApp();
    const body = {
      date: '2026-09-03',
      name: 'A',
      gender: 'Male',
      age: 30,
      phone: '9876543210',
      amount: 400,
    };

    let limited: Awaited<ReturnType<typeof postJson>> | undefined;
    for (let attempt = 0; attempt < 11 && !limited; attempt++) {
      const result = await postJson(
        app,
        '/api/appointment/book-pay-at-clinic',
        body,
      );
      if (result.status === 429) limited = result;
    }

    expect(limited?.json).toEqual({
      success: false,
      error:
        'Too many booking attempts. Please try again in 30 minutes or call +91 6033521499.',
      code: 'BOOKING_RATE_LIMITED',
    });
  });
});
