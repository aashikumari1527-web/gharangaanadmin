GHAR ANGAAN — PROFESSIONAL ADMIN PANEL

This is the separate admin website package. It is prepared for a shared Firebase connection with the public GHAR ANGAAN storefront, but it is NOT connected to a live database yet because the Firebase project has intentionally not been created/configured.

HOW THE TWO WEBSITES CONNECT
1. Deploy the public storefront folder as one Netlify site.
2. Deploy this admin folder as a second, separate Netlify site.
3. When Firebase setup begins, use the SAME Firebase Web App configuration in both sites.
4. Both sites use the same Realtime Database paths:
   /angaanCo/catalog
   /angaanCo/orders
   /angaanCo/customRequests
   /angaanCo/settings
5. Admin changes to products and stock are written to /angaanCo/catalog. Public order submissions are written to /angaanCo/orders. The admin panel listens to those paths for updates.

BEFORE LIVE CONNECTION
- Replace PASTE_* values in firebase-config.js with the new GHAR ANGAAN Firebase Web App config.
- Enable Email/Password Authentication and create the authorised admin user.
- Verify that the admin user's UID matches ANGAAN_ADMIN_UID in firebase-config.js and the rules.
- Enable the Realtime Database and merge only the GHAR ANGAAN /angaanCo rules into this new project's rules.
- Add the same Firebase Web App config to the public website's 01-Public-Website/firebase-config.js.
- Deploy both sites again and test product sync, stock updates and a test order.

IMPORTANT
- Firebase config values are web-app configuration, not service-account secrets.
- Never paste service-account private keys, passwords, or admin SDK credentials into browser files.
- Do not replace another application's rules with this project's rules.
- The current placeholder configuration means this panel cannot sign in or sync until Firebase is added.
