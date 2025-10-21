# Doctor Appointment Booking System - Backend API

RESTful API for managing doctor appointments built with Node.js, Express, and MongoDB.

## Features

- User authentication (JWT)
- Role-based access control (Doctor/Patient)
- Time slot management
- Appointment booking and management
- MongoDB database integration

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── db.js              # Database connection
│   ├── models/
│   │   ├── User.js            # User model
│   │   ├── TimeSlot.js        # TimeSlot model
│   │   └── Appointment.js     # Appointment model
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── appointmentController.js
│   │   └── slotController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── appointmentRoutes.js
│   │   └── slotRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── roleMiddleware.js
│   │   └── errorHandler.js
│   ├── utils/
│   │   └── jwt.js
│   └── server.js              # Entry point
├── .env
├── .env.example
└── package.json
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Start MongoDB (if running locally):
```bash
mongod
```

4. Run the server:
```bash
# Development mode
npm run dev

# Production mode
npm start
```

The API will be available at `http://localhost:5000`

## Environment Variables

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://admin:password@localhost:27017/appointments?authSource=admin
JWT_SECRET=your_super_secret_key_here_change_in_production
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Appointments
- `GET /api/appointments/available` - Get available slots (public)
- `POST /api/appointments/book` - Book appointment (patient only)
- `GET /api/appointments/my` - Get patient's appointments (patient only)
- `GET /api/appointments/all` - Get all appointments (doctor only)
- `PATCH /api/appointments/:id/status` - Update appointment status (doctor only)
- `DELETE /api/appointments/:id` - Cancel appointment (protected)

### Slots
- `GET /api/slots/doctors` - Get all doctors (public)
- `POST /api/slots/create` - Create time slots (doctor only)
- `GET /api/slots/my` - Get doctor's slots (doctor only)
- `DELETE /api/slots/:id` - Delete slot (doctor only)

## API Usage Examples

### Register a Doctor
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "doctor@example.com",
    "password": "password123",
    "role": "doctor",
    "name": "Dr. John Smith",
    "phone": "1234567890",
    "specialization": "Cardiology"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "doctor@example.com",
    "password": "password123"
  }'
```

### Create Time Slots (Doctor)
```bash
curl -X POST http://localhost:5000/api/slots/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "date": "2025-10-25",
    "slots": [
      {"startTime": "09:00", "endTime": "09:30"},
      {"startTime": "09:30", "endTime": "10:00"},
      {"startTime": "10:00", "endTime": "10:30"}
    ]
  }'
```

### Book Appointment (Patient)
```bash
curl -X POST http://localhost:5000/api/appointments/book \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "slotId": "SLOT_ID_HERE",
    "patientName": "Jane Doe",
    "contactInfo": "jane@example.com",
    "reason": "Regular checkup"
  }'
```

## Database Models

### User
- email (unique)
- password (hashed)
- role (doctor/patient)
- name
- phone
- specialization (for doctors)

### TimeSlot
- doctorId (ref: User)
- date
- startTime
- endTime
- duration
- isAvailable

### Appointment
- slotId (ref: TimeSlot)
- patientId (ref: User)
- doctorId (ref: User)
- patientName
- contactInfo
- reason
- status (scheduled/completed/cancelled)

## Error Handling

The API uses consistent error responses:

```json
{
  "success": false,
  "message": "Error description"
}
```

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Role-based access control
- Protected routes
- Input validation
- CORS configuration

## Development

Run in development mode with auto-reload:
```bash
npm run dev
```

## License

ISC
