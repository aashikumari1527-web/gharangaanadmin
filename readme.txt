GHAR ANGAAN — FIREBASE-CONNECTED ADMIN PANEL

This is a live Firebase admin application, not the old localStorage/demo prototype.
It reads and writes ONLY these Ghar Angaan paths:
  /angaanCo/catalog
  /angaanCo/orders
  /angaanCo/customRequests
  /angaanCo/settings

FEATURES
- Firebase Email/Password admin sign-in, restricted in the app to the configured admin UID.
- Live overview counts and recent orders.
- Product add/edit/delete with set-level cost, packaging cost and minimum ₹100 target profit.
- Selling price automatically calculated as cost + packaging + target profit (rounded up to whole rupees).
- Live order list and order status updates.
- Custom request list and status updates.
- Live stock editing and store settings saved to Firebase.
- Duplicate legacy product key /angaanCo/catalog/clear-hooks is removed on authorised admin connection; the Set of 5 utility hook record remains.
- Store UPI QR is included as payment-qr.png. Payment status must still be verified through a trusted payment provider or manually; a QR scan alone is not automatic verification.

REQUIRED BEFORE DEPLOYMENT
1. Open firebase-config.js and replace every PASTE_* placeholder with the Firebase Web App config from Firebase Console > Project settings > General > Your apps.
2. Confirm the admin account UID is exactly 9rqRlQhcC1Mh1unXpnQgZ6N9Cc23. If not, update ANGAAN_ADMIN_UID in firebase-config.js AND the matching UID in firebase-database-rules.json.
3. Enable Email/Password authentication in Firebase Authentication.
4. Publish firebase-database-rules.json only if you intend to use the Ghar Angaan-only rules. These rules are scoped to /angaanCo and are supplied as a complete rules file with top-level deny-by-default. If this Firebase project also hosts Diet Delight, do NOT replace its complete rules with this file; merge the /angaanCo branch into the existing rules instead.
5. Deploy the contents of this ZIP as the Netlify publish directory (index.html must be at the published root).
6. Test admin login, catalogue reads/writes, order visibility, stock changes and settings before accepting customers.

IMPORTANT
- This ZIP does not connect to or modify your live Firebase project automatically.
- Firebase web config is intended for browser use; never paste service-account private keys here.
- If the configured UID is not your actual authenticated admin UID, login will be rejected.
- Payment QR display does not verify payment. Automatic Razorpay verification requires a Razorpay account, server-side order creation and signature verification using a secret kept on a secure server/function, not in this static website.
