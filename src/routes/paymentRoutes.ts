/**
 * TEMPORARY: PhonePe payment routes disabled (SDK uninstalled).
 * Full implementation: `src/preserved/phonepe/paymentRoutes.ts`
 */

import express from 'express';

const router = express.Router();

const DISABLED_BODY = {
  success: false,
  code: 'PHONEPE_DISABLED',
  error:
    'Online PhonePe payments are temporarily disabled. Book online and pay at the clinic.',
};

const rejectDisabled: express.RequestHandler = (_req, res) => {
  return res.status(503).json(DISABLED_BODY);
};

/* PRESERVED live routes (create-order, callback, status, webhook-status, …)
   — see src/preserved/phonepe/paymentRoutes.ts */

router.post('/create-order', rejectDisabled);
router.get('/callback', rejectDisabled);
router.get('/status-by-transaction/:transactionId', rejectDisabled);
router.get('/webhook-status/:transactionId', rejectDisabled);

export default router;
