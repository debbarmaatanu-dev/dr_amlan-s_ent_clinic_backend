/**
 * TEMPORARY: PhonePe webhook routes disabled (SDK uninstalled).
 * Full implementation: `src/preserved/phonepe/webhookRoutes.ts`
 */

import express from 'express';

const router = express.Router();

const DISABLED_BODY = {
  success: false,
  code: 'PHONEPE_DISABLED',
  error:
    'Online PhonePe payments are temporarily disabled. Webhooks are not accepted.',
};

const rejectDisabled: express.RequestHandler = (_req, res) => {
  return res.status(503).json(DISABLED_BODY);
};

/* PRESERVED live webhook auth + event handlers
   — see src/preserved/phonepe/webhookRoutes.ts */

router.post('/webhook', rejectDisabled);
router.get('/webhook-test', rejectDisabled);
router.post('/webhook-test', rejectDisabled);

export default router;
