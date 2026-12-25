import express from 'express';
import type {BookingData} from '../types/types.js';
import {db} from '../services/firebaseAdmin.js';
import {confirmPayAtClinicBooking} from '../services/bookingService.js';
import {validateBookingDate} from '../utils/clinicSchedule.js';
import {isClinicOpen} from '../services/clinicService.js';
import {logger} from '../utils/logger.js';
import {bookingRateLimiter} from '../middleware/rateLimiter.js';

const router = express.Router();

/**
 * Format date from YYYY-MM-DD to DD-MM-YYYY for Firestore document ID
 * (shared helper used by search / slots / temporary book-pay-at-clinic)
 */

const formatDateToDocId = (dateString: string): string => {
  const [year, month, day] = dateString.split('-');
  return `${day}-${month}-${year}`;
};

/**
 * TEMPORARY: POST /api/appointment/book-pay-at-clinic
 * Book online without PhonePe; payment collected at the clinic.
 * PhonePe create-order / confirmBooking pipeline remains in paymentRoutes + bookingService.
 */
router.post('/book-pay-at-clinic', bookingRateLimiter, async (req, res) => {
  try {
    const {date, name, gender, age, phone, amount} = req.body;

    if (!date || !name || !gender || !age || !phone) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
      });
    }

    if (amount !== 500) {
      return res.status(400).json({
        success: false,
        error: 'Invalid amount',
      });
    }

    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid phone number',
      });
    }

    const dateValidation = validateBookingDate(date);
    if (!dateValidation.isValid) {
      return res.status(400).json({
        success: false,
        error: dateValidation.error || 'Invalid appointment date',
      });
    }

    const clinicStatus = await isClinicOpen();
    if (!clinicStatus.isOpen) {
      return res.status(400).json({
        success: false,
        error: clinicStatus.reason || 'Clinic bookings are temporarily closed',
        code: 'CLINIC_CLOSED',
      });
    }

    // TEMPORARY: daily online slot cap disabled (restore 10-slot limit later)
    /* PRESERVED slot limit pre-check:
    const docId = formatDateToDocId(date);
    const docSnap = await db
      .collection('appointment_bookings')
      .doc(docId)
      .get();

    if (docSnap.exists) {
      const data = docSnap.data();
      const bookings = data?.bookings || [];
      if (bookings.length >= 10) {
        return res.status(400).json({
          success: false,
          error: 'No slots available for this date',
        });
      }
    }
    */

    logger.log('Creating pay-at-clinic booking for:', {
      date,
      name,
      phone,
      amount,
    });

    const bookingResult = await confirmPayAtClinicBooking({
      date,
      name,
      gender,
      age,
      phone,
      amount,
    });

    if (!bookingResult.success || !bookingResult.booking) {
      return res.status(400).json({
        success: false,
        error: bookingResult.error || 'Failed to confirm booking',
      });
    }

    return res.json({
      success: true,
      slotNumber: bookingResult.slotNumber,
      date: bookingResult.date,
      name: bookingResult.name,
      orderId: bookingResult.orderId,
      paymentId: bookingResult.paymentId,
      booking: {
        slotNumber: bookingResult.booking.slotNumber,
        date: bookingResult.date,
        name: bookingResult.booking.name,
        gender: bookingResult.booking.gender,
        age: bookingResult.booking.age,
        phone: bookingResult.booking.phone,
        amount: bookingResult.booking.amount,
        paymentId: bookingResult.booking.paymentId,
        orderId: bookingResult.booking.orderId,
        paymentMethod: bookingResult.booking.paymentMethod,
        paymentStatus: bookingResult.booking.paymentStatus,
      },
    });
  } catch (error) {
    logger.error('Error in book-pay-at-clinic:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
});

/**
 * POST /api/appointment/search
 * Search for appointment by phone number and date
 */
router.post('/search', async (req, res) => {
  try {
    const {phone, date} = req.body;

    // Validate required fields
    if (!phone || !date) {
      return res.status(400).json({
        success: false,
        error: 'Phone number and date are required',
      });
    }

    // Validate phone number format
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid phone number format',
      });
    }

    // Search in appointment_bookings collection
    const docId = formatDateToDocId(date);
    const docRef = db.collection('appointment_bookings').doc(docId);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.json({
        success: false,
        error: 'No appointments found for this date',
      });
    }

    const data = docSnap.data();
    const bookings: BookingData[] = data?.bookings || [];

    // Find all bookings with matching phone number
    const matchingBookings = bookings.filter(
      (b: BookingData) => b.phone === phone,
    );

    if (matchingBookings.length === 0) {
      return res.json({
        success: false,
        error:
          'No appointment found for this phone number on the selected date',
      });
    }

    // If single booking, return it directly for receipt view
    if (matchingBookings.length === 1) {
      const booking = matchingBookings[0];
      const bookingData = {
        slotNumber: booking.slotNumber,
        date: date,
        name: booking.name,
        gender: booking.gender,
        age: booking.age,
        phone: booking.phone,
        amount: booking.amount,
        paymentId: booking.paymentId,
        orderId: booking.orderId,
        paymentMethod:
          booking.paymentMethod ||
          (booking.paymentStatus === 'pay_at_clinic' ? 'pay_at_clinic' : 'UPI'),
        paymentStatus: booking.paymentStatus,
      };

      return res.json({
        success: true,
        booking: bookingData,
        multiple: false,
        message: 'Appointment found successfully',
      });
    }

    // If multiple bookings, return all for table view
    const sortedBookings = matchingBookings.sort(
      (a, b) => a.slotNumber - b.slotNumber,
    );
    const bookingsData = sortedBookings.map(booking => ({
      slotNumber: booking.slotNumber,
      date: date,
      name: booking.name,
      gender: booking.gender,
      age: booking.age,
      phone: booking.phone,
      amount: booking.amount,
      paymentId: booking.paymentId,
      orderId: booking.orderId,
      paymentMethod:
        booking.paymentMethod ||
        (booking.paymentStatus === 'pay_at_clinic' ? 'pay_at_clinic' : 'UPI'),
      paymentStatus: booking.paymentStatus,
      timestamp: booking.timestamp,
    }));

    return res.json({
      success: true,
      bookings: bookingsData,
      multiple: true,
      totalBookings: matchingBookings.length,
      message: `${matchingBookings.length} appointments found for this phone number`,
    });
  } catch (error) {
    console.error('Error searching appointment:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
});

/**
 * GET /api/appointment/available-slots?date=YYYY-MM-DD
 * Online slots remaining for a date (admin SDK only; client Firestore denied)
 */
router.get('/available-slots', async (req, res) => {
  try {
    const dateParam = req.query.date;
    if (
      typeof dateParam !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(dateParam)
    ) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or missing date (use YYYY-MM-DD)',
      });
    }

    // TEMPORARY: no daily online slot cap — always report slots open for UI.
    /* PRESERVED 10-slot remaining math:
    const docId = formatDateToDocId(dateParam);
    const docSnap = await db
      .collection('appointment_bookings')
      .doc(docId)
      .get();

    let availableSlots: number;
    if (docSnap.exists) {
      const data = docSnap.data();
      const bookings = data?.bookings || [];
      availableSlots = Math.max(0, 10 - bookings.length);
    } else {
      availableSlots = 10;
    }
    */
    const availableSlots = 999;

    return res.json({
      success: true,
      availableSlots,
    });
  } catch (error) {
    console.error('Error fetching available slots:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
});

/**
 * GET /api/appointment/clinic-status
 * Get clinic status for public display (no auth required)
 */
router.get('/clinic-status', async (_, res) => {
  try {
    const {getClinicStatus} = await import('../services/clinicService.js');
    const status = await getClinicStatus();

    return res.json({
      success: true,
      status,
    });
  } catch (error) {
    console.error('Error fetching clinic status:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
});

export default router;
