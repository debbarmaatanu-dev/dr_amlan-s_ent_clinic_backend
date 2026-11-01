/**
 * TEMPORARY: PhonePe SDK removed from dependencies.
 * Full implementation: `src/preserved/phonepe/phonePeService.ts`
 */

import type {
  PaymentOrderData,
  PaymentOrderResponse,
  PaymentStatusResponse,
} from '../types/types.js';

const DISABLED =
  'Online PhonePe payments are temporarily disabled. Book online and pay at the clinic.';

export const createPaymentOrder = async (
  _amount: number,
  _bookingData: PaymentOrderData,
): Promise<PaymentOrderResponse> => {
  return {success: false, error: DISABLED};
};

export const checkPaymentStatus = async (
  _merchantTransactionId: string,
): Promise<PaymentStatusResponse> => {
  return {success: false, error: DISABLED};
};

export const initiateRefund = async (
  _originalTransactionId: string,
  _amount: number,
  _reason: string = 'Booking slot unavailable',
) => {
  return {success: false, error: DISABLED};
};

export const validateWebhookCallback = (
  _username: string,
  _password: string,
  _authorizationHeader: string,
  _responseBody: string,
): never => {
  throw new Error(DISABLED);
};
