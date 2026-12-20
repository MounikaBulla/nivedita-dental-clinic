# Nivedita Dental Admin (Expo)

This mobile app uses the same Next.js API and MongoDB as the patient website. It does not have a separate database.

## Setup
1. Install Node.js and Expo Go on your phone.
2. In this folder, copy `.env.example` to `.env` (or configure `EXPO_PUBLIC_API_URL` in your shell/environment).
3. Set `EXPO_PUBLIC_API_URL` to the laptop's current LAN IPv4 address, for example `http://192.168.1.100:3000`. Do not use `localhost` on the phone. Find the address with `ipconfig` on Windows.
4. Start the website backend from the `dental-website` folder with `npm run dev -- --hostname 0.0.0.0`.
5. In this folder run `npm install`, then `npx expo start --tunnel` and scan the QR code.
6. Sign in using `ADMIN_EMAIL` and the original password whose bcrypt hash is in the website `.env.local`.

## Notes
- The backend URL must be reachable from the phone. If using a LAN IP, both devices need a reachable network; allow Node.js through Windows Firewall for private networks if prompted.
- This project uses SecureStore to keep the admin token on device. The API token expires after 8 hours.
- Do not use this learning project with real patient records until it is deployed over HTTPS and reviewed for privacy/security, rate limiting, audit logging, and operational reliability.
