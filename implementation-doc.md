# Doctor Appointment Booking System - Complete Implementation Guide

## Table of Contents
1. [Project Overview](#project-overview)
2. [System Architecture](#system-architecture)
3. [Technology Stack](#technology-stack)
4. [Database Design](#database-design)
5. [Backend Implementation](#backend-implementation)
6. [Frontend Implementation](#frontend-implementation)
7. [Authentication & Security](#authentication--security)
8. [Docker Configuration](#docker-configuration)
9. [Deployment Strategy](#deployment-strategy)
10. [Testing Strategy](#testing-strategy)
11. [Step-by-Step Implementation Plan](#step-by-step-implementation-plan)

---

## Project Overview

### Objective
Build a full-stack web application for doctor appointment booking with separate views for patients and doctors.

### Core Features
- **Patient Flow**: Browse available slots, book appointments, cancel bookings
- **Doctor Flow**: Manage time slots, view all appointments, update appointment status
- **Authentication**: Separate sign-up/login for doctors and patients
- **Calendar Interface**: Visual representation of available and booked slots

### Timeline Estimate
- **Total Time**: 25-35 hours
- **Recommended Duration**: 5-7 days for quality implementation

---

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Layer (Browser)                   │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         React.js Frontend (Port 3000)                 │  │
│  │  - Authentication Pages                               │  │
│  │  - Patient Dashboard                                  │  │
│  │  - Doctor Admin Dashboard                             │  │
│  │  - Calendar Component                                 │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ↕ HTTP/REST API
┌─────────────────────────────────────────────────────────────┐
│                   Application Layer                          │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │      Node.js + Express Backend (Port 5000)            │  │
│  │  - REST API Endpoints                                 │  │
│  │  - JWT Authentication Middleware                      │  │
│  │  - Business Logic Layer                               │  │
│  │  - Input Validation                                   │  │
│  │  - Error Handling                                     │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ↕ Mongoose ODM
┌─────────────────────────────────────────────────────────────┐
│                    Data Layer                                │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         MongoDB Database (Port 27017)                 │  │
│  │  - Users Collection                                   │  │
│  │  - TimeSlots Collection                               │  │
│  │  - Appointments Collection                            │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

**Patient Booking Flow:**
```
User clicks slot → Frontend validates → 
POST /api/appointments/book → 
Backend validates JWT & data → 
Check slot availability → 
Create appointment in DB → 
Update slot status → 
Return success/error response
```

**Doctor Creating Slots:**
```
Doctor enters time slots → Frontend validates → 
POST /api/appointments/slots → 
Backend validates doctor JWT → 
Create multiple TimeSlot documents → 
Return created slots
```

---

## Technology Stack

### Frontend
- **React.js** (v18+): UI framework
- **React Router** (v6): Client-side routing
- **Axios**: HTTP client for API calls
- **Tailwind CSS**: Utility-first CSS framework
- **React Big Calendar** or **FullCalendar**: Calendar component
- **date-fns** or **moment.js**: Date manipulation
- **React Hook Form**: Form handling and validation

### Backend
- **Node.js** (v18+): Runtime environment
- **Express.js** (v4): Web framework
- **Mongoose**: MongoDB ODM
- **jsonwebtoken (JWT)**: Authentication tokens
- **bcryptjs**: Password hashing
- **express-validator**: Input validation
- **cors**: Cross-origin resource sharing
- **dotenv**: Environment variable management

### Database
- **MongoDB** (v6+): NoSQL database
- **Why MongoDB**: 
  - Flexible schema for appointments
  - Easy to modify appointment structure
  - Good performance for read-heavy operations
  - JSON-like documents match well with JavaScript

### DevOps
- **Docker**: Containerization
- **Docker Compose**: Multi-container orchestration
- **Git**: Version control

---

## Database Design

### Collections Schema

#### 1. Users Collection

```javascript
{
  _id: ObjectId,
  email: String (unique, required),
  password: String (hashed, required),
  role: String (enum: ['doctor', 'patient'], required),
  name: String (required),
  phone: String (required),
  specialization: String (required if role='doctor'),
  createdAt: Date (default: Date.now),
  updatedAt: Date
}
```

**Indexes:**
- `email`: Unique index for fast login queries
- `role`: Index for filtering by user type

#### 2. TimeSlots Collection

```javascript
{
  _id: ObjectId,
  doctorId: ObjectId (ref: 'User', required),
  date: Date (required),
  startTime: String (required, format: "HH:mm"),
  endTime: String (required, format: "HH:mm"),
  duration: Number (minutes, default: 30),
  isAvailable: Boolean (default: true),
  createdAt: Date (default: Date.now)
}
```

**Indexes:**
- `doctorId`: For filtering slots by doctor
- `date`: For date-based queries
- `isAvailable`: For quickly finding available slots
- Compound index: `{doctorId: 1, date: 1, isAvailable: 1}` for efficient queries

#### 3. Appointments Collection

```javascript
{
  _id: ObjectId,
  slotId: ObjectId (ref: 'TimeSlot', required),
  patientId: ObjectId (ref: 'User', required),
  doctorId: ObjectId (ref: 'User', required),
  patientName: String (required),
  contactInfo: String (required),
  reason: String (required),
  status: String (enum: ['scheduled', 'completed', 'cancelled'], default: 'scheduled'),
  bookedAt: Date (default: Date.now),
  updatedAt: Date
}
```

**Indexes:**
- `patientId`: For patient's appointment history
- `doctorId`: For doctor's appointment list
- `slotId`: For slot-based queries
- `status`: For filtering by appointment status

### Database Relationships

```
User (Doctor) ←──── TimeSlot ←──── Appointment ────→ User (Patient)
     1                 1:N              1:1                1
```

---

## Backend Implementation

### Project Structure

```
backend/
├── src/
│   ├── server.js                 # Entry point
│   ├── config/
│   │   └── db.js                 # Database connection
│   ├── models/
│   │   ├── User.js               # User model
│   │   ├── TimeSlot.js           # TimeSlot model
│   │   └── Appointment.js        # Appointment model
│   ├── controllers/
│   │   ├── authController.js     # Authentication logic
│   │   ├── appointmentController.js
│   │   └── slotController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── appointmentRoutes.js
│   │   └── slotRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT verification
│   │   ├── roleMiddleware.js     # Role-based access
│   │   └── errorHandler.js       # Global error handler
│   └── utils/
│       └── validators.js         # Custom validators
├── .env
├── .env.example
├── package.json
├── Dockerfile
└── README.md
```

### Key API Endpoints

#### Authentication Routes

```javascript
POST /api/auth/signup
Body: { email, password, role, name, phone, specialization? }
Response: { token, user: { id, email, role, name } }

POST /api/auth/login
Body: { email, password }
Response: { token, user: { id, email, role, name } }

GET /api/auth/me
Headers: { Authorization: "Bearer <token>" }
Response: { user: { id, email, role, name } }
```

#### Appointment Routes

```javascript
GET /api/appointments/available
Query: { date?, doctorId? }
Response: { slots: [{ _id, date, startTime, endTime, doctorId }] }

POST /api/appointments/book
Headers: { Authorization: "Bearer <token>" }
Body: { slotId, patientName, contactInfo, reason }
Response: { appointment: {...}, message: "Appointment booked successfully" }

GET /api/appointments/all
Headers: { Authorization: "Bearer <token>" } (Doctor only)
Response: { appointments: [...] }

GET /api/appointments/my
Headers: { Authorization: "Bearer <token>" } (Patient only)
Response: { appointments: [...] }

PATCH /api/appointments/:id/status
Headers: { Authorization: "Bearer <token>" } (Doctor only)
Body: { status: "completed" | "cancelled" }
Response: { appointment: {...} }

DELETE /api/appointments/:id
Headers: { Authorization: "Bearer <token>" }
Response: { message: "Appointment cancelled" }
```

#### Slot Routes (Doctor Only)

```javascript
POST /api/slots/create
Headers: { Authorization: "Bearer <token>" }
Body: { 
  date: "2025-10-20",
  slots: [
    { startTime: "09:00", endTime: "09:30" },
    { startTime: "09:30", endTime: "10:00" }
  ]
}
Response: { slots: [...], message: "Slots created successfully" }

GET /api/slots/my
Headers: { Authorization: "Bearer <token>" }
Response: { slots: [...] }

DELETE /api/slots/:id
Headers: { Authorization: "Bearer <token>" }
Response: { message: "Slot deleted" }
```

### Sample Controller Implementation

```javascript
// controllers/appointmentController.js

const Appointment = require('../models/Appointment');
const TimeSlot = require('../models/TimeSlot');

// Get available slots
exports.getAvailableSlots = async (req, res) => {
  try {
    const { date, doctorId } = req.query;
    
    const query = { isAvailable: true };
    
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }
    
    if (doctorId) {
      query.doctorId = doctorId;
    }
    
    const slots = await TimeSlot.find(query)
      .populate('doctorId', 'name specialization')
      .sort({ date: 1, startTime: 1 });
    
    res.json({ success: true, slots });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Book appointment
exports.bookAppointment = async (req, res) => {
  try {
    const { slotId, patientName, contactInfo, reason } = req.body;
    const patientId = req.user.id;
    
    // Check if slot exists and is available
    const slot = await TimeSlot.findById(slotId);
    
    if (!slot) {
      return res.status(404).json({ 
        success: false, 
        message: 'Slot not found' 
      });
    }
    
    if (!slot.isAvailable) {
      return res.status(400).json({ 
        success: false, 
        message: 'Slot is no longer available' 
      });
    }
    
    // Create appointment
    const appointment = await Appointment.create({
      slotId,
      patientId,
      doctorId: slot.doctorId,
      patientName,
      contactInfo,
      reason,
      status: 'scheduled'
    });
    
    // Mark slot as unavailable
    slot.isAvailable = false;
    await slot.save();
    
    res.status(201).json({ 
      success: true, 
      appointment,
      message: 'Appointment booked successfully' 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
```

### Middleware Implementation

```javascript
// middleware/authMiddleware.js

const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
  try {
    let token;
    
    if (req.headers.authorization?.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'Not authorized' 
      });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

// middleware/roleMiddleware.js

exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: 'You do not have permission to perform this action' 
      });
    }
    next();
  };
};
```

---

## Frontend Implementation

### Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── App.js
│   ├── index.js
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.jsx
│   │   │   └── Footer.jsx
│   │   ├── common/
│   │   │   ├── Button.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Modal.jsx
│   │   │   └── Loader.jsx
│   │   └── calendar/
│   │       ├── CalendarView.jsx
│   │       └── TimeSlotCard.jsx
│   ├── pages/
│   │   ├── auth/
│   │   │   ├── Login.jsx
│   │   │   └── Signup.jsx
│   │   ├── patient/
│   │   │   ├── PatientDashboard.jsx
│   │   │   ├── BookAppointment.jsx
│   │   │   └── MyAppointments.jsx
│   │   └── doctor/
│   │       ├── DoctorDashboard.jsx
│   │       ├── ManageSlots.jsx
│   │       └── AllAppointments.jsx
│   ├── services/
│   │   ├── api.js              # Axios instance
│   │   ├── authService.js
│   │   └── appointmentService.js
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── hooks/
│   │   ├── useAuth.js
│   │   └── useAppointments.js
│   ├── utils/
│   │   ├── dateHelpers.js
│   │   └── validators.js
│   └── styles/
│       └── index.css
├── .env
├── package.json
├── Dockerfile
└── tailwind.config.js
```

### Key Components

#### 1. Authentication Context

```javascript
// context/AuthContext.jsx

import React, { createContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const userData = await authService.getCurrentUser();
        setUser(userData);
      } catch (error) {
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  };

  const login = async (email, password) => {
    const { token, user } = await authService.login(email, password);
    localStorage.setItem('token', token);
    setUser(user);
  };

  const signup = async (userData) => {
    const { token, user } = await authService.signup(userData);
    localStorage.setItem('token', token);
    setUser(user);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
```

#### 2. API Service

```javascript
// services/api.js

import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

#### 3. Calendar Component

```javascript
// components/calendar/CalendarView.jsx

import React, { useState, useEffect } from 'react';
import { format, addDays, startOfWeek } from 'date-fns';
import { appointmentService } from '../../services/appointmentService';
import TimeSlotCard from './TimeSlotCard';

const CalendarView = ({ onSlotSelect }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSlots();
  }, [selectedDate]);

  const fetchSlots = async () => {
    setLoading(true);
    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const data = await appointmentService.getAvailableSlots(dateStr);
      setSlots(data.slots);
    } catch (error) {
      console.error('Error fetching slots:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (days) => {
    setSelectedDate(addDays(selectedDate, days));
  };

  return (
    <div className="calendar-view">
      <div className="flex justify-between items-center mb-6">
        <button 
          onClick={() => handleDateChange(-1)}
          className="px-4 py-2 bg-blue-500 text-white rounded"
        >
          Previous Day
        </button>
        
        <h2 className="text-2xl font-bold">
          {format(selectedDate, 'EEEE, MMMM d, yyyy')}
        </h2>
        
        <button 
          onClick={() => handleDateChange(1)}
          className="px-4 py-2 bg-blue-500 text-white rounded"
        >
          Next Day
        </button>
      </div>

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : slots.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No available slots for this date
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {slots.map((slot) => (
            <TimeSlotCard 
              key={slot._id} 
              slot={slot} 
              onSelect={() => onSlotSelect(slot)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CalendarView;
```

#### 4. Protected Route

```javascript
// components/ProtectedRoute.jsx

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (role && user.role !== role) {
    return <Navigate to="/" />;
  }

  return children;
};

export default ProtectedRoute;
```

### Routing Structure

```javascript
// App.js

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import PatientDashboard from './pages/patient/PatientDashboard';
import DoctorDashboard from './pages/doctor/DoctorDashboard';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          
          <Route 
            path="/patient/*" 
            element={
              <ProtectedRoute role="patient">
                <PatientDashboard />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/doctor/*" 
            element={
              <ProtectedRoute role="doctor">
                <DoctorDashboard />
              </ProtectedRoute>
            } 
          />
          
          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
```

---

## Authentication & Security

### Password Hashing

```javascript
// models/User.js

const bcrypt = require('bcryptjs');

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};
```

### JWT Token Generation

```javascript
// utils/jwt.js

const jwt = require('jsonwebtoken');

exports.generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};
```

### Environment Variables

```bash
# backend/.env

NODE_ENV=development
PORT=5000

# MongoDB
MONGODB_URI=mongodb://admin:password@mongodb:27017/appointments?authSource=admin

# JWT
JWT_SECRET=your_super_secret_key_here_change_in_production
JWT_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:3000
```

```bash
# frontend/.env

REACT_APP_API_URL=http://localhost:5000/api
```

---

## Docker Configuration

### Backend Dockerfile

```dockerfile
# backend/Dockerfile

FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 5000

CMD ["npm", "run", "dev"]
```

### Frontend Dockerfile

```dockerfile
# frontend/Dockerfile

FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

### Docker Compose

```yaml
# docker-compose.yml

version: '3.8'

services:
  mongodb:
    image: mongo:6
    container_name: appointment-db
    restart: unless-stopped
    ports:
      - "27017:27017"
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: password
      MONGO_INITDB_DATABASE: appointments
    volumes:
      - mongo-data:/data/db
    networks:
      - appointment-network

  backend:
    build: ./backend
    container_name: appointment-backend
    restart: unless-stopped
    ports:
      - "5000:5000"
    environment:
      NODE_ENV: development
      PORT: 5000
      MONGODB_URI: mongodb://admin:password@mongodb:27017/appointments?authSource=admin
      JWT_SECRET: your_secret_key_change_in_production
      JWT_EXPIRES_IN: 7d
      CORS_ORIGIN: http://localhost:3000
    depends_on:
      - mongodb
    volumes:
      - ./backend:/app
      - /app/node_modules
    networks:
      - appointment-network

  frontend:
    build: ./frontend
    container_name: appointment-frontend
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      REACT_APP_API_URL: http://localhost:5000/api
    depends_on:
      - backend
    volumes:
      - ./frontend:/app
      - /app/node_modules
    networks:
      - appointment-network

volumes:
  mongo-data:

networks:
  appointment-network:
    driver: bridge
```

### Commands

```bash
# Start all services
docker-compose up --build

# Start in detached mode
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f

# Rebuild specific service
docker-compose up --build backend
```

---

## Deployment Strategy

### Local Development (Required)

**Setup:**
1. Clone repository
2. Run `docker-compose up --build`
3. Access at `http://localhost:3000`

**For Evaluators:**
```bash
git clone <repository-url>
cd doctor-appointment-system
docker-compose up --build
```

### Live Deployment (Bonus)

#### Option 1: Vercel + Render + MongoDB Atlas

**Frontend (Vercel):**
1. Connect GitHub repository
2. Set build command: `npm run build`
3. Set environment variable: `REACT_APP_API_URL=<backend-url>`
4. Deploy automatically on push

**Backend (Render):**
1. Create new Web Service
2. Connect GitHub repository
3. Set build command: `npm install`
4. Set start command: `npm start`
5. Add environment variables
6. Deploy

**Database (MongoDB Atlas):**
1. Create free cluster
2. Create database user
3. Whitelist IP addresses (0.0.0.0/0 for development)
4. Get connection string
5. Update `MONGODB_URI` in backend

#### Option 2: Railway (All-in-One)

1. Connect GitHub repository
2. Railway auto-detects Docker configuration
3. Deploy entire docker-compose setup
4. Get public URLs for frontend and backend

---

## Testing Strategy

### Backend Testing

**Tools:**
- Jest: Testing framework
- Supertest: HTTP assertions

**Test Categories:**
1. **Unit Tests**: Individual functions
2. **Integration Tests**: API endpoints
3. **Authentication Tests**: JWT and login flow

**Example Test:**
```javascript
// tests/appointments.test.js

describe('POST /api/appointments/book', () => {
  it('should book an appointment successfully', async () => {
    const response = await request(app)
      .post('/api/appointments/book')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({
        slotId: testSlotId,
        patientName: 'John Doe',
        contactInfo: 'john@example.com',
        reason: 'Checkup'
      });
    
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.appointment).toBeDefined();
  });
});
```

### Frontend Testing

**Tools:**
- React Testing Library
- Jest

**Test Categories:**
1. **Component Tests**: UI components render correctly
2. **Integration Tests**: User flows
3. **E2E Tests** (optional): Full user journey

---

## Step-by-Step Implementation Plan

### Phase 1: Project Setup (Day 1 - 3 hours)

1. **Initialize Project Structure**
   - Create root directory
   - Initialize backend: `npm init`
   - Initialize frontend: `npx create-react-app frontend`
   - Set up Git repository

2. **Install Dependencies**
   
   Backend:
   ```bash
   npm install express mongoose bcryptjs jsonwebtoken cors dotenv express-validator
   npm install --save-dev nodemon
   ```
   
   Frontend:
   ```bash
   npm install axios react-router-dom date-fns
   npm install --save-dev tailwindcss
   ```

3. **Configure Environment Variables**
   - Create `.env` files
   - Add `.env.example` templates
   - Update `.gitignore`

### Phase 2: Database & Models (Day 1-2 - 4 hours)

1. **Set up MongoDB Connection**
   - Create `config/db.js`
   - Test connection

2. **Create Mongoose Models**
   - User model with password hashing
   - TimeSlot model
   - Appointment model

3. **Test Models**
   - Create sample data
   - Verify relationships

### Phase 3: Backend API (Day 2-3 - 8 hours)

1. **Authentication System**
   - Signup endpoint
   - Login endpoint
   - JWT middleware
   - Role-based middleware

2. **Appointment Endpoints**
   - Get available slots
   - Book appointment
   - Get all appointments (doctor)
   - Get my appointments (patient)
   - Cancel appointment

3. **Slot Management Endpoints**
   - Create slots (doctor)
   - Get my slots (doctor)
   - Delete slots (doctor)

4. **Error Handling**
   - Global error handler
   - Validation middleware

### Phase 4: Frontend - Authentication (Day 3-4 - 5 hours)

1. **Auth Context & Services**
   - Create AuthContext
   - Create authService
   - Set up axios interceptors

2. **Auth Pages**
   - Login page with form validation
   - Signup page with role selection
   - Protected route component

3. **Test Authentication Flow**
   - Sign up as doctor
   - Sign up as patient
   - Log in and out

### Phase 5: Frontend - Patient Flow (Day 4-5 - 6 hours)

1. **Calendar Component**
   - Install calendar library
   - Display available slots
   - Date navigation

2. **Booking Flow**
   - Slot selection
   - Booking form
   - Confirmation message

3. **My Appointments Page**
   - List patient's appointments
   - Cancel functionality

### Phase 6: Frontend - Doctor Flow (Day 5-6 - 6 hours)

1. **Doctor Dashboard**
   - Overview of appointments
   - Quick stats

2. **Manage Slots**
   - Create time slots form
   - Bulk slot creation
   - View and delete slots

3. **All Appointments View**
   - List all booked appointments
   - Mark as completed/cancelled
   - Filter and search

### Phase 7: Docker Configuration (Day 6 - 3 hours)

1. **Create Dockerfiles**
   - Backend Dockerfile
   - Frontend Dockerfile

2. **Docker Compose**
   - Configure all services
   - Set up networking
   - Test container orchestration

3. **Test Complete Setup**
   - `docker-compose up`
   - Verify all services running
   - Test full user flow

### Phase 8: Testing & Bug Fixes (Day 6-7 - 4 hours)

1. **Manual Testing**
   - Test all user flows
   - Test error scenarios
   - Test edge cases

2. **Bug Fixes**
   - Fix discovered issues
   - Improve error messages
   - Enhance UX

3. **Performance Optimization**
   - Add loading states
   - Optimize queries
   - Add caching if needed

### Phase 9: Documentation (Day 7 - 2 hours)

1. **README.md**
   - Setup instructions
   - Architecture overview
   - API documentation
   - Environment variables

2. **Code Comments**
   - Add inline comments
   - Document complex logic

3. **Report Document**
   - Design decisions
   - Technology choices
   - Challenges and solutions

### Phase 10: Deployment (Optional - Day 7 - 3 hours)

1. **Set up MongoDB Atlas**
2. **Deploy Backend to Render**
3. **Deploy Frontend to Vercel**
4. **Test Live Application**

---

## Best Practices & Tips

### Code Quality

1. **Use ESLint and Prettier**
2. **Write meaningful commit messages**
3. **Keep components small and focused**
4. **Use async/await instead of promises**
5. **Handle all errors gracefully**

### Security

1. **Never commit `.env` files**
2. **Use strong JWT secrets**
3. **Validate all user inputs**
4. **Hash passwords before storing**
5. **Use HTTPS in production**

### Performance

1. **Add database indexes**
2. **Implement pagination for large lists**
3. **Use React.memo for expensive components**
4. **Lazy load routes**
5. **Optimize images**

### Git Workflow

```bash
# Example commit messages
git commit -m "feat: add user authentication"
git commit -m "fix: resolve slot booking race condition"
git commit -m "docs: update README with setup instructions"
git commit -m "style: format code with prettier"
```

---

## Common Pitfalls to Avoid

1. **Race Conditions**: Two users booking same slot
   - Solution: Use transactions or optimistic locking

2. **Timezone Issues**: Dates displaying incorrectly
   - Solution: Store dates in UTC, convert for display

3. **Missing Validation**: Invalid data reaching database
   - Solution: Validate on both frontend and backend

4. **Memory Leaks**: Not cleaning up useEffect
   - Solution: Return cleanup functions

5. **CORS Issues**: Frontend can't reach backend
   - Solution: Configure CORS properly

---

## Additional Features (If Time Permits)

1. **Email Notifications**: Send confirmation emails
2. **Calendar Export**: Export appointments to Google Calendar
3. **Search & Filter**: Search appointments by date/patient
4. **Analytics Dashboard**: Show booking statistics
5. **Multi-Doctor Support**: Multiple doctors in system
6. **Recurring Slots**: Create recurring availability

---

## Resources & Documentation

### Official Documentation
- [React Documentation](https://react.dev)
- [Express.js Guide](https://expressjs.com)
- [MongoDB Manual](https://docs.mongodb.com)
- [Docker Documentation](https://docs.docker.com)

### Helpful Libraries
- [React Big Calendar](https://github.com/jquense/react-big-calendar)
- [date-fns](https://date-fns.org)
- [React Hook Form](https://react-hook-form.com)

### Video Tutorials (Reference)
- MERN Stack tutorials on YouTube
- Docker Compose tutorials
- JWT Authentication tutorials

---

## Submission Checklist

- [ ] All core features implemented
- [ ] Docker setup working (`docker-compose up`)
- [ ] README.md with clear instructions
- [ ] Code is commented and clean
- [ ] Git history with meaningful commits
- [ ] .env.example files included
- [ ] Report document (max 3 pages)
- [ ] (Optional) Live deployment URL
- [ ] (Optional) Bonus features implemented
- [ ] Repository is private
- [ ] Invitation sent to "tzamalisp"

---

## Final Notes

This is a comprehensive project that demonstrates full-stack development skills. Take your time with each phase, test thoroughly, and don't hesitate to refactor as you learn better patterns.

**Good luck with your implementation! 🚀**