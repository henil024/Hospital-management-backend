# Hospital Management System

A full-stack Hospital Management System built with **Node.js**, **Express.js**, **MongoDB**, and **React (Vite)**. It includes JWT authentication, role-based access, doctor profile management, appointment scheduling with real-time slot conflict checks, and Cloudinary image uploads.

## Features

- **User Authentication & Authorization**: Register, login, and logout using **JWT** (`jsonwebtoken`), `cookie-parser`, and **bcrypt** password hashing.
- **Role-Based Dashboards & Protected Routes**: Dedicated Admin dashboard (`AdminDashboard.jsx`) and protected frontend routes (`ProtectedRoute.jsx`).
- **Doctor Management (CRUD)**: Add, view, update, and delete doctor profiles with image uploads handled via **Multer** and **Cloudinary**.
- **Smart Appointment Scheduling**:
  - Browse doctors (`Doctors.jsx`) and book appointments (`BookAppointment.jsx`).
  - Date validation and duplicate-slot conflict checks so two patients cannot book the same doctor at the same time.
  - Fetch booked slots and disable already-booked or past time slots on the current day.
  - View and manage bookings in `MyAppointments.jsx`.
- **Centralized Error Handling & Utilities**: Custom `ApiError`, `ApiResponse`, `asyncHandler`, and `error.middleware.js`.

## Tech Stack

### Backend
- **Runtime & Framework**: Node.js, Express.js (`^5.3.0`)
- **Database**: MongoDB with Mongoose (`^9.13.7`)
- **Auth & Security**: `jsonwebtoken` (`^9.0.3`), `bcrypt` (`^6.0.0`), `cookie-parser` (`^1.4.7`), `cors` (`^2.8.6`)
- **File Uploads**: `multer` (`^2.5.0`), `cloudinary` (`^2.12.1`)
- **Config & Dev**: `dotenv` (`^18.0.10`), `nodemon` (`^3.1.15`)

### Frontend
- **Library & Build Tool**: React with Vite
- **HTTP Client**: Axios (`src/api/axios.js`)
- **State Management**: React Context API (`AuthContext.jsx`)

## Project Structure