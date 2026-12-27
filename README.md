# Real-Time Package Tracking & Delivery Management System

A working full-stack starter implementation with:
- Next.js + TypeScript web dashboard
- FastAPI backend
- PostgreSQL database
- Redis cache
- WebSockets for live tracking updates
- React Native / Expo mobile app
- Docker Compose for backend infrastructure

## Quick start

### 1. Start PostgreSQL, Redis and FastAPI
```bash
docker compose up --build
```

Backend: http://localhost:8000  
Swagger: http://localhost:8000/docs

### 2. Run the Next.js dashboard
```bash
cd web
npm install
npm run dev
```
Open http://localhost:3000

### 3. Run the mobile app
```bash
cd mobile
npm install
npx expo start
```

For a physical phone, change `API_URL` and `WS_URL` in `mobile/App.tsx` to the IP address of the computer running FastAPI.

## Demo flow

1. Open the web dashboard.
2. Create a package from the dashboard.
3. Copy the generated tracking number.
4. Open the tracking page using `http://localhost:3000/track/<TRACKING_NUMBER>`.
5. Change the package status/location from the dashboard.
6. The tracking page receives the update immediately through WebSockets.

## API

- `GET /health`
- `GET /packages`
- `POST /packages`
- `GET /packages/{tracking_number}`
- `PATCH /packages/{tracking_number}/status`
- `GET /packages/{tracking_number}/events`
- `WS /ws/packages/{tracking_number}`

This repository is intentionally structured as a portfolio-ready working model. Production deployments should add real authentication, authorization, secure secrets, migrations, background workers, monitoring and cloud deployment configuration.

## Package Tracking Features

- Real-time package status tracking
- Package creation and tracking number generation
- Delivery status management
- Tracking event history
- WebSocket-based live updates
- Redis caching for tracking data
- PostgreSQL persistence
- Next.js web dashboard
- React Native delivery agent application
- FastAPI REST API
