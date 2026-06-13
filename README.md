# Inventory Mobile App

React Native / Expo app for the inventory microservice backend.

## Get Started

1. Install dependencies.

   ```bash
   npm install
   ```

2. Configure backend URLs.

   Copy `.env.example` to `.env.local` and update the IP/ports for your machine.

   If your services are behind one API gateway:

   ```bash
   EXPO_PUBLIC_API_BASE_URL=http://YOUR_LAPTOP_IP:8080
   EXPO_PUBLIC_USER_SERVICE_PATH=/user-service
   EXPO_PUBLIC_ITEM_SERVICE_PATH=/item-service
   EXPO_PUBLIC_INVOICE_SERVICE_PATH=/invoice-service
   EXPO_PUBLIC_ORG_SERVICE_PATH=/organization-service
   ```

   If services run independently, set separate URLs instead:

   ```bash
   EXPO_PUBLIC_USER_SERVICE_URL=http://YOUR_LAPTOP_IP:8081
   EXPO_PUBLIC_ITEM_SERVICE_URL=http://YOUR_LAPTOP_IP:8082
   EXPO_PUBLIC_INVOICE_SERVICE_URL=http://YOUR_LAPTOP_IP:8083
   EXPO_PUBLIC_ORG_SERVICE_URL=http://YOUR_LAPTOP_IP:8084
   ```

3. Start the app.

   ```bash
   npx expo start
   ```

## Connected Services

- `user-service`: login, users, addresses, mobile/email assignment
- `mediconnect-backend` / item service: items, item lines, categories, stock
- `invoice-service`: cart, quantity updates, checkout/order placement
- `organization-service`: organization APIs through `src/api/organizationApi.ts`
- Eureka server/client: backend-only service discovery

The mobile app should call the gateway or service URLs. Eureka should remain in the backend layer for service discovery.
