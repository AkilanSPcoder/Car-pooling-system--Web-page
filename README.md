# 🚗 SmartPool - Modern Full-Stack Carpooling Platform

SmartPool is a full-stack web application designed to connect drivers with passengers heading in the same direction. Featuring interactive map routing with **Leaflet.js**, role-based dashboards, real-time seat tracking, and a glassmorphic user interface, SmartPool makes commute sharing efficient and eco-friendly.

---

## 🔑 Pre-Configured Demo Credentials

You can test all user roles using the pre-seeded demo accounts below (or create new accounts on the Register page):

| Role | Email | Password | Features Unlocked |
| :--- | :--- | :--- | :--- |
| **Driver** | `driver@smartpool.com` | `password123` | Post new rides with Leaflet map, review passenger requests |
| **Passenger** | `passenger@smartpool.com` | `password123` | Search trips, request seat bookings, track booking history |
| **Admin** | `admin@smartpool.com` | `password123` | System analytics dashboard, overall bookings, contact logs |

---

## 🛠️ Tech Stack

### **Frontend**
* **Framework**: React 18+ (powered by Vite)
* **Routing**: React Router v6
* **Map & Geocoding**: Leaflet.js, React-Leaflet, and OpenStreetMap (Nominatim API)
* **Styling**: Vanilla CSS with modern Glassmorphic design system, CSS Variables, and Lucide React Icons

### **Backend**
* **Runtime & Framework**: Node.js & Express.js REST API
* **Authentication**: JSON Web Tokens (JWT) & `bcryptjs` password hashing
* **Database**: SQLite3 (`carpooling.db`) with Promise-based query abstractions

---

## 📁 Project Directory Structure

```text
Car-pooling-system--Web-page/
├── backend/                  # Node.js & Express REST API Backend
│   ├── db.js                 # SQLite Database setup and table schemas
│   ├── server.js             # Express API entry point
│   ├── middleware/           # JWT & Role-Based Authorization
│   │   └── auth.js
│   └── routes/               # API route modules
│       ├── admin.js          # Admin dashboard analytics & logs
│       ├── auth.js           # User registration, login, profile (/me)
│       ├── bookings.js       # Seat requests, approvals, cancellations
│       ├── public.js         # Contact & feedback submissions
│       └── rides.js          # Ride posting & route search
│
├── frontend/                 # Vite + React Single Page Application (SPA)
│   ├── index.html            # HTML entry point with Leaflet & Google Fonts
│   ├── vite.config.js        # Vite build & API proxy setup
│   └── src/
│       ├── App.jsx           # Routes & ProtectedRoute components
│       ├── index.css         # Glassmorphic Dark UI design system
│       ├── components/       # Navbar & MapView Leaflet component
│       ├── context/          # AuthContext (JWT & session state)
│       └── pages/            # Role-based pages (Home, Login, Register,
│                             # OfferRide, SearchRide, MyBookings, 
│                             # DriverRequests, AdminDashboard, Contact, Feedback)
```

---

## ⚡ Quick Start & Setup

### Prerequisites
* [Node.js](https://nodejs.org/) (v18 or higher)
* `npm` package manager

### 1. Start the Backend API Server
```powershell
cd backend
npm install
npm start
```
> 🚀 **Backend runs at**: `http://localhost:5000`

### 2. Start the Frontend React Development Server
```powershell
cd frontend
npm install
npm run dev
```
> 🌐 **Frontend runs at**: `http://localhost:3000`

---

## 🗝️ Core Features & User Roles

### 🔑 **Authentication & Role Switcher**
* Support for three user roles during registration and sign-in: **Driver**, **Passenger**, and **Admin**.
* JWT token persistence in `localStorage` with automatic session validation.

### 🚘 **Driver Portal**
* **Offer a Ride**: Publish trip details (start origin, destination, intermediate pickup stops, date, available seats) with an interactive Leaflet route map preview.
* **Passenger Requests**: Review incoming seat requests from passengers; approve (`confirmed`) or decline (`cancelled`).

### 🎒 **Passenger Portal**
* **Search Rides**: Search available rides by origin, destination, or travel date with map route line visualization.
* **Book Seats**: Request seat reservations on active rides.
* **My Bookings**: View booking history and track live status (`requested`, `confirmed`, `cancelled`).

### 🛡️ **Admin Dashboard**
* Overview stats: Total users, posted rides, booking requests, and feedback count.
* Comprehensive table of all system-wide bookings, incoming contact messages, and user feedback logs.

---

## 📡 REST API Endpoint Reference

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register new user account |
| `POST` | `/api/auth/login` | Public | Authenticate user & receive JWT |
| `GET` | `/api/auth/me` | Authenticated | Fetch current user session |
| `GET` | `/api/rides/search` | Public | Search available rides |
| `POST` | `/api/rides` | Driver | Post a new ride |
| `GET` | `/api/rides/driver` | Driver | Fetch driver's posted rides |
| `POST` | `/api/bookings` | Passenger | Submit seat booking request |
| `GET` | `/api/bookings/my-bookings` | Passenger | Fetch passenger's bookings |
| `GET` | `/api/bookings/driver-requests` | Driver | Fetch passenger requests for driver's rides |
| `PUT` | `/api/bookings/:id/status` | Auth | Update booking status (`confirmed` / `cancelled`) |
| `GET` | `/api/admin/dashboard` | Admin | Fetch system analytics & overview |
| `POST` | `/api/public/contact` | Public | Send inquiry message |
| `POST` | `/api/public/feedback` | Public | Submit platform feedback |

---

## 📄 License
This project is developed for carpooling demonstration purposes.
