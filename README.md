# Nivedita Multispeciality Dental Clinic — Complete Starter Project

This package contains two apps that share one API and MongoDB database:
- `dental-website`: Next.js patient website and backend API
- `dental-admin`: Expo React Native admin app

Read each folder README for setup. Start MongoDB first, configure `dental-website/.env.local`, install dependencies in both folders, then run the backend before opening Expo. Update `EXPO_PUBLIC_API_URL` to your laptop IPv4 address.

Important: This is a starter/learning project. The admin appointment endpoints require a bearer token. Public booking POST is intentionally unauthenticated. Before real patient data, add rate limiting, audit logs, robust availability/overlap checks, HTTPS, backups, and a security/privacy review.
