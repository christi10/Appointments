# MediCare Portal - Healthcare Management System

A comprehensive healthcare management system with separate backend API and frontend application, fully containerized with Docker.

## 📁 Project Structure

```
appointment_Project/
├── backend/                 # Node.js/Express API
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Custom middleware
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   └── server.js       # Server entry point
│   ├── .env.example        # Environment variables template
│   ├── .gitignore
│   ├── Dockerfile
│   └── package.json
│
├── frontend/               # React application
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── context/        # React context providers
│   │   ├── hooks/          # Custom React hooks
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── App.js
│   │   └── index.js
│   ├── .env.example        # Environment variables template
│   ├── .gitignore
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml      # Docker orchestration
├── .gitignore
└── README.md

```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ (for local development)
- Docker and Docker Compose (for containerized deployment)
- MongoDB (local or cloud instance)

### Local Development

#### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

Backend runs on `http://localhost:5000`

#### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
# Edit .env with your configuration
npm start
```

Frontend runs on `http://localhost:3000`

### Docker Deployment

#### Run with Docker Compose (Recommended)

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

Services will be available at:
- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`

#### Manual Docker Build

**Backend:**
```bash
cd backend
docker build -t medicare-backend .
docker run -p 5000:5000 --env-file .env medicare-backend
```

**Frontend:**
```bash
cd frontend
docker build -t medicare-frontend .
docker run -p 3000:80 medicare-frontend
```

## 🔧 Configuration

### Backend Environment Variables

Create `backend/.env` from `backend/.env.example`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development
```

### Frontend Environment Variables

Create `frontend/.env` from `frontend/.env.example`:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

## 📋 Features

- **Patient Management**: Comprehensive patient records and history
- **Appointment Booking**: Online appointment scheduling system
- **Doctor Dashboard**: Manage appointments and patient information
- **Admin Panel**: System administration and user management
- **Authentication**: Secure JWT-based authentication
- **Role-Based Access**: Patient, Doctor, and Admin roles
- **Responsive Design**: Works on desktop, tablet, and mobile

## 🏗️ Tech Stack

### Backend
- Node.js & Express
- MongoDB with Mongoose
- JWT Authentication
- bcrypt for password hashing
- CORS enabled

### Frontend
- React 18
- React Router v6
- Tailwind CSS
- Axios for API calls
- Context API for state management

### DevOps
- Docker & Docker Compose
- Nginx (for frontend production)
- Multi-stage builds

## 🧪 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Patients
- `GET /api/patients` - Get all patients
- `GET /api/patients/:id` - Get patient by ID
- `POST /api/patients` - Create patient
- `PUT /api/patients/:id` - Update patient
- `DELETE /api/patients/:id` - Delete patient

### Appointments
- `GET /api/appointments` - Get all appointments
- `GET /api/appointments/:id` - Get appointment by ID
- `POST /api/appointments` - Create appointment
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Delete appointment

### Users
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user

## 🔒 Security

- Passwords are hashed using bcrypt
- JWT tokens for authentication
- Protected routes with middleware
- Environment variables for sensitive data
- `.env` files are gitignored

## 📝 Git Guidelines

### Before Pushing to GitHub

1. **Never commit sensitive files:**
   - `.env` files (use `.env.example` instead)
   - `node_modules/`
   - Database files
   - Build artifacts

2. **Verify gitignore is working:**
   ```bash
   git status
   ```
   Ensure no sensitive files appear

3. **Create .env.example files:**
   - Copy your `.env` files
   - Replace actual values with placeholders
   - Commit `.env.example` files

### Initial Git Setup

```bash
# Initialize repository at root
cd /path/to/appointment_Project
git init

# Add all files (respecting .gitignore)
git add .

# Verify what will be committed
git status

# Commit
git commit -m "Initial commit: MediCare Portal full-stack application"

# Add remote repository
git remote add origin https://github.com/yourusername/medicare-portal.git

# Push to GitHub
git push -u origin main
```

## 📦 Production Deployment

### Build for Production

**Backend:**
```bash
cd backend
npm run build  # if applicable
NODE_ENV=production npm start
```

**Frontend:**
```bash
cd frontend
npm run build
# Serve the build folder with nginx or any static server
```

### Docker Production

The included Dockerfiles use multi-stage builds for optimized production images.

```bash
docker-compose -f docker-compose.yml up -d
```

## 🐛 Troubleshooting

### Port Conflicts
If ports 3000 or 5000 are in use:
- Edit `docker-compose.yml` to change port mappings
- Or stop conflicting services

### Database Connection
- Ensure MongoDB is running
- Check `MONGODB_URI` in backend `.env`
- For Docker, ensure network connectivity

### Frontend API Connection
- Verify `REACT_APP_API_URL` points to backend
- Check CORS settings in backend

## 👥 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

## 📧 Contact

For questions or support, please open an issue on GitHub.

---

Built with ❤️ for better healthcare management
