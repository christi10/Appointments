# Doctor Appointment Booking System - Frontend

React-based frontend for the Doctor Appointment Booking System with separate interfaces for patients and doctors.

## ✅ Complete Implementation

All features have been implemented including:
- Patient portal (dashboard, booking, appointments)
- Doctor portal (dashboard, slots, appointments)
- Authentication system with JWT
- Protected routes with role-based access

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm start
```

Application will run at http://localhost:3000

## Tech Stack

- React 18+
- React Router v6
- Axios
- Tailwind CSS
- date-fns

## Features

### Patient Portal
✅ Dashboard with upcoming appointments
✅ Book appointments with available doctors
✅ View and cancel appointments
✅ Filter appointments by status

### Doctor Portal
✅ Dashboard with statistics
✅ Create and manage time slots
✅ View all patient appointments
✅ Update appointment status

## Environment Setup

Create `.env` file:
```
REACT_APP_API_URL=http://localhost:5001/api
```

## Project Structure

```
src/
├── components/
│   ├── common/          # ProtectedRoute
│   └── layout/          # Navbar
├── pages/
│   ├── auth/            # Login, Signup
│   ├── patient/         # Patient portal pages
│   └── doctor/          # Doctor portal pages
├── services/            # API services
├── context/             # AuthContext
└── hooks/               # useAuth
```

## User Guide

### For Patients
1. Sign up with role "Patient"
2. Browse available doctors and time slots
3. Book appointments
4. View/cancel appointments

### For Doctors
1. Sign up with role "Doctor" + specialization
2. Create time slots for availability
3. View all appointments
4. Mark appointments as completed/cancelled

## API Integration

Backend must be running on http://localhost:5001

See backend README for setup instructions.

## License

ISC
