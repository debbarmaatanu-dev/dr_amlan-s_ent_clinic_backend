import {beforeEach, describe, expect, it, jest} from '@jest/globals';

const mockRunTransaction = jest.fn();
const mockDoc = jest.fn();
const mockCollection = jest.fn();

jest.mock('./firebaseAdmin.js', () => ({
  db: {
    runTransaction: (...args: unknown[]) => mockRunTransaction(...args),
    collection: (...args: unknown[]) => mockCollection(...args),
  },
}));

import {
  confirmPayAtClinicBooking,
  MAX_BOOKINGS_PER_PHONE_PER_DATE,
} from './bookingService.js';

describe('confirmPayAtClinicBooking', () => {
  beforeEach(() => {
    mockRunTransaction.mockReset();
    mockDoc.mockReset();
    mockCollection.mockReset();

    mockDoc.mockReturnValue({path: 'appointment_bookings/03-09-2026'});
    mockCollection.mockReturnValue({
      doc: (...args: unknown[]) => mockDoc(...args),
    });
  });

  it('writes a pay-at-clinic booking and returns receipt fields', async () => {
    mockRunTransaction.mockImplementation(
      async (
        callback: (tx: {
          get: (ref: unknown) => Promise<unknown>;
          set: (ref: unknown, data: unknown) => void;
        }) => Promise<unknown>,
      ) => {
        const transaction = {
          get: jest.fn(async () => ({
            exists: false,
            data: () => undefined,
          })),
          set: jest.fn(),
        };
        return callback(transaction);
      },
    );

    const result = await confirmPayAtClinicBooking({
      date: '2026-09-03',
      name: 'Test Patient',
      gender: 'Male',
      age: 30,
      phone: '9876543210',
      amount: 500,
    });

    expect(result.success).toBe(true);
    expect(result.slotNumber).toBe(1);
    expect(result.paymentId).toBe('PAY_AT_CLINIC');
    expect(result.orderId).toMatch(/^clinic_/);
    expect(result.booking).toEqual(
      expect.objectContaining({
        slotNumber: 1,
        name: 'Test Patient',
        amount: 500,
        paymentStatus: 'pay_at_clinic',
        paymentMethod: 'pay_at_clinic',
        paymentId: 'PAY_AT_CLINIC',
      }),
    );
    expect(mockCollection).toHaveBeenCalledWith('appointment_bookings');
    expect(mockDoc).toHaveBeenCalledWith('03-09-2026');
  });

  it('assigns the next slot when bookings already exist', async () => {
    mockRunTransaction.mockImplementation(
      async (
        callback: (tx: {
          get: (ref: unknown) => Promise<unknown>;
          set: (ref: unknown, data: unknown) => void;
        }) => Promise<unknown>,
      ) => {
        const transaction = {
          get: jest.fn(async () => ({
            exists: true,
            data: () => ({
              bookings: [{slotNumber: 1}, {slotNumber: 3}, {slotNumber: 2}],
            }),
          })),
          set: jest.fn(),
        };
        return callback(transaction);
      },
    );

    const result = await confirmPayAtClinicBooking({
      date: '2026-09-03',
      name: 'Next Slot',
      gender: 'Female',
      age: 25,
      phone: '9876543211',
      amount: 500,
    });

    expect(result.success).toBe(true);
    expect(result.slotNumber).toBe(4);
  });

  // TEMPORARY: daily online slot cap disabled — restore this test with the limit
  /* PRESERVED:
  it('returns no-slots error when the day is full', async () => {
    ...
    expect(result).toEqual({
      success: false,
      error: 'No slots available for this date',
    });
  });
  */

  it('allows booking when 10+ bookings already exist (slot cap off)', async () => {
    mockRunTransaction.mockImplementation(
      async (
        callback: (tx: {
          get: (ref: unknown) => Promise<unknown>;
          set: (ref: unknown, data: unknown) => void;
        }) => Promise<unknown>,
      ) => {
        const transaction = {
          get: jest.fn(async () => ({
            exists: true,
            data: () => ({
              bookings: Array.from({length: 10}, (_, i) => ({
                slotNumber: i + 1,
              })),
            }),
          })),
          set: jest.fn(),
        };
        return callback(transaction);
      },
    );

    const result = await confirmPayAtClinicBooking({
      date: '2026-09-03',
      name: 'Full Day',
      gender: 'Male',
      age: 40,
      phone: '9876543212',
      amount: 500,
    });

    expect(result.success).toBe(true);
    expect(result.slotNumber).toBe(11);
  });

  describe('per-phone limit for one appointment date', () => {
    const mockExistingBookings = (phones: string[]) => {
      const set = jest.fn();
      mockRunTransaction.mockImplementation(
        async (
          callback: (tx: {
            get: (ref: unknown) => Promise<unknown>;
            set: (ref: unknown, data: unknown) => void;
          }) => Promise<unknown>,
        ) =>
          callback({
            get: jest.fn(async () => ({
              exists: true,
              data: () => ({
                bookings: phones.map((phone, i) => ({
                  slotNumber: i + 1,
                  phone,
                })),
              }),
            })),
            set,
          }),
      );
      return set;
    };

    const book = () =>
      confirmPayAtClinicBooking({
        date: '2026-09-03',
        name: 'Same Phone',
        gender: 'Male',
        age: 30,
        phone: '9876543213',
        amount: 500,
      });

    it('is 10 bookings', () => {
      expect(MAX_BOOKINGS_PER_PHONE_PER_DATE).toBe(10);
    });

    it('allows the 10th booking for the same phone', async () => {
      const set = mockExistingBookings(Array(9).fill('9876543213'));

      const result = await book();

      expect(result.success).toBe(true);
      expect(result.slotNumber).toBe(10);
      expect(set).toHaveBeenCalledTimes(1);
    });

    it('refuses the 11th booking for the same phone without writing', async () => {
      const set = mockExistingBookings(Array(10).fill('9876543213'));

      const result = await book();

      expect(result).toEqual({
        success: false,
        error:
          'This phone number already has 10 bookings for this date. Please call +91 6033521499 for help.',
      });
      expect(set).not.toHaveBeenCalled();
    });

    it('does not count other phone numbers', async () => {
      const set = mockExistingBookings([
        ...Array(9).fill('9876543213'),
        ...Array(10).fill('9876543299'),
      ]);

      const result = await book();

      expect(result.success).toBe(true);
      expect(result.slotNumber).toBe(20);
      expect(set).toHaveBeenCalledTimes(1);
    });
  });
});
