# Wheelz — Car Rental in Alexandria

Wheelz is a car-rental web application for Alexandria, Egypt. Visitors compare daily rentals from agencies
and private hosts, see the deposit, mileage and pickup point (Sidi Gaber Station, Borg El Arab Airport,
San Stefano or host delivery) before reserving, open a car's details page, and send a booking request.
Staff can add, edit and delete cars on the **Manage Fleet** page.

- **Phase 1:** front-end (HTML, CSS, JavaScript). The landing page follows the provided Figma template
  (light and dark themes). The other pages are our own design.
- **Phase 2:** back-end with Node.js, Express and MongoDB. Every page loads its data from the API with `fetch()`.

## Team members

| # | Full name | Student ID |
|---|-----------|------------|
| 1 | Abdelrahman Ahmed Abdelhamid | 2406244856 |
| 2 | Mahmoud Osama Elsayed | 2406241599 |
| 3 | Asser Ayman Hassan | 2406244474 |
| 4 | Abdelrahman Muhammad Shaaban | 2406248729 |
| 5 | Muhammad Muhammad Mahmoud | 2406255803 |
| 6 | Ahmed Atef Mohamed Mosaad Elwakeel | 2406243529 |
| 7 | Adel George Adel | 2406245614 |

## Tech stack

| Part | Technologies |
|------|--------------|
| Front-end | HTML5, CSS3 (custom properties for light/dark themes), vanilla JavaScript (ES2020, `fetch()`) |
| Back-end | Node.js, Express 4, Mongoose 8, MongoDB, `cors`, `dotenv`, `nodemon` (dev) |

## Project structure

```
wheelz-site/
|-- backend/    server.js, models/ (Vehicle.js, Booking.js), data.js, seed.js, package.json, .env.example
`-- frontend/   index.html (landing), results.html (listing), vehicle.html (details), plan.html (booking form),
                summary.html, rentals.html, manage.html, signin.html, signup.html, account.html, css/, js/, assets/
```

## How to run

### 1. Install
- [Node.js](https://nodejs.org) 18 or newer
- [MongoDB Community Server](https://www.mongodb.com/try/download/community), running locally on port 27017
  (or a MongoDB Atlas connection string)

### 2. Environment variables
Copy `backend/.env.example` to `backend/.env`:

```
MONGO_URI=mongodb://127.0.0.1:27017/wheelz
PORT=5000
```

| Variable | Meaning |
|----------|---------|
| `MONGO_URI` | MongoDB connection string |
| `PORT` | Port for the Express server (default 5000) |

### 3. Install, seed and start

```bash
cd backend
npm install
npm run seed
npm run dev
```

(The same three commands also work from the project root.)

Then open **http://localhost:5000**. Express serves the front-end and the API from the same server.

## Database (MongoDB collections)

| Model | Role | Main fields (required marked *) |
|-------|------|----------------------------------|
| `Vehicle` | Main collection the site shows (11 seeded cars) | `id`*, `name`*, `provider`*, `type`* (agency/host), `point`* (pickup), `gearbox`*, `seats`*, `doors`*, `rate`*, `deposit`*, `km`*, `image`*, `licence`*, `rating`, `count`, `driver`, `includedDriver` |
| `Booking` | Created by the visitor through the booking form | `voucher`*, `carId`*, `carName`*, `driverName`*, `mobile`*, `age`*, `licence`*, `pickup`*, `start`*, `end`*, `days`*, `base`*, `trip`*, `due`*, `mileage`*, `extras`, `deposit`, `status` |

## API routes

Base URL: `http://localhost:5000/api`

| Method | Route | What it does |
|--------|-------|--------------|
| GET | `/api/vehicles` | Get all vehicles. Filters: `?category=city\|family\|suv\|driver`, `?pickup=sidi-gaber\|san-stefano\|borg-el-arab`, `?gearbox=automatic\|manual`, `?type=agency\|host`, `?maxRate=2000` |
| GET | `/api/vehicles/:id` | Get one vehicle by MongoDB `_id` or slug `id` |
| POST | `/api/vehicles` | Add a vehicle (`name`, `provider`, `rate`, `seats` required) |
| PUT | `/api/vehicles/:id` | Edit a vehicle |
| DELETE | `/api/vehicles/:id` | Delete a vehicle |
| GET | `/api/bookings` | Get all bookings (newest first) |
| POST | `/api/bookings` | Create a booking (`carId`, `driverName`, `mobile`, `start`, `end` required) |
| PATCH | `/api/bookings/:voucher/cancel` | Cancel a booking by its voucher code |

Errors come back as JSON `{ "error": "..." }`:
- **400** for missing required data, invalid JSON or an invalid id
- **404** when a vehicle, booking or route is not found
- **500** for unexpected server errors

## Pages

| Page | File | Data from API |
|------|------|---------------|
| Landing (Figma) | `index.html` | Car-category cards (counts and "from" prices), featured car card, hero price callout |
| Car listing | `results.html` | All vehicles with filters and sort (`GET /api/vehicles`) |
| Car details | `vehicle.html?id=…` | One vehicle on its own page |
| Booking form | `plan.html` → `summary.html` | Creates a booking (`POST /api/bookings`) |
| My rentals | `rentals.html` | All bookings (`GET /api/bookings`) |
| Manage fleet | `manage.html` | Add, edit and delete vehicles (POST / PUT / DELETE) |
| Sign in / Sign up / Account | `signin.html`, `signup.html`, `account.html` | — |

## Screenshots

Add screenshots of the main pages in light and dark mode to `screenshots/`:

| Page | Light | Dark |
|------|-------|------|
| Landing | ![](screenshots/home-light.png) | ![](screenshots/home-dark.png) |
| Car listing | ![](screenshots/results-light.png) | ![](screenshots/results-dark.png) |
| Car details | ![](screenshots/vehicle-light.png) | ![](screenshots/vehicle-dark.png) |
| Manage fleet | ![](screenshots/manage-light.png) | ![](screenshots/manage-dark.png) |
