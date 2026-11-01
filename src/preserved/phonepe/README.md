# Preserved PhonePe gateway code (inactive)

Full implementations kept for restore when online payment returns:

- `phonePeService.ts.txt`
- `paymentRoutes.ts.txt`
- `webhookRoutes.ts.txt`

Stored as `.ts.txt` so ESLint/tsc ignore them while still in git.

Active stubs live at:

- `src/services/phonePeService.ts`
- `src/routes/paymentRoutes.ts`
- `src/routes/webhookRoutes.ts`

## Restore checklist

1. Reinstall `@phonepe-pg/pg-sdk-node` and restore package.json override `"class-transformer": "0.3.2"` if the SDK still requires it.
2. Copy these files back over the stubs (or swap contents).
3. Re-enable frontend `initiatePayment` / payment-callback flow from `dr_amlan-s_ent_clinic/src/preserved/phonepe/`.
4. Uncomment PhonePe env vars in `.env.example` / Vercel.
5. Re-run lint, `tsc`, tests, and a PhonePe sandbox payment.
