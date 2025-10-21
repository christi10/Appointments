# Docker Setup Guide

## 🐳 Complete 3-Container Architecture

This project uses Docker Compose to run all services in separate containers:

1. **Frontend** (React + Nginx) - Port 3000
2. **Backend** (Node.js/Express) - Port 5001
3. **Database** (MongoDB) - Port 27017

All containers communicate over a private Docker network.

## 📋 Prerequisites

- Docker Desktop installed and running
- At least 4GB RAM available for Docker

## 🚀 Quick Start

### Start All Services
```bash
docker-compose up -d
```

This will:
- Build the frontend and backend images (first time only)
- Start MongoDB, Backend, and Frontend containers
- Set up networking between containers
- Run in detached mode (background)

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f frontend
docker-compose logs -f backend
docker-compose logs -f mongodb
```

### Stop All Services
```bash
docker-compose down
```

### Stop and Remove Volumes (⚠️ Deletes database data)
```bash
docker-compose down -v
```

## 🔍 Service Details

### Frontend Container
- **Port:** 3000 (mapped to container port 80)
- **Technology:** React served by Nginx
- **Build:** Multi-stage build for optimized production image
- **Access:** http://localhost:3000

### Backend Container
- **Port:** 5001
- **Technology:** Node.js + Express
- **Features:** Hot reload enabled with volume mounting
- **Access:** http://localhost:5001/api
- **Health Check:** Pings `/api/auth/me` endpoint

### MongoDB Container
- **Port:** 27017
- **Version:** MongoDB 6
- **Credentials:**
  - Username: `admin`
  - Password: `password`
  - Database: `appointments`
- **Persistence:** Data stored in Docker volume `mongo-data`
- **Health Check:** Uses mongosh ping command

## 📊 Container Status

Check running containers:
```bash
docker ps
```

Expected output:
```
appointment-frontend  - Running on port 3000
appointment-backend   - Running on port 5001
appointment-db        - Running on port 27017
```

## 🔧 Development Commands

### Rebuild Containers
If you change Dockerfile or dependencies:
```bash
docker-compose up -d --build
```

### Restart a Specific Service
```bash
docker-compose restart backend
docker-compose restart frontend
```

### Access Container Shell
```bash
# Backend
docker exec -it appointment-backend sh

# Frontend
docker exec -it appointment-frontend sh

# MongoDB
docker exec -it appointment-db mongosh -u admin -p password
```

### View Resource Usage
```bash
docker stats
```

## 🐛 Troubleshooting

### Port Already in Use
If ports 3000, 5001, or 27017 are in use:
```bash
# Find process using port
lsof -ti:3000
lsof -ti:5001
lsof -ti:27017

# Kill process
kill -9 <PID>
```

### Container Won't Start
Check logs for errors:
```bash
docker-compose logs backend
docker-compose logs frontend
```

### Database Connection Issues
Verify MongoDB is healthy:
```bash
docker-compose ps
```

Look for "healthy" status under MongoDB.

### Clear Everything and Start Fresh
```bash
# Stop all containers
docker-compose down -v

# Remove all images
docker rmi appointment-frontend appointment-backend mongo:6

# Rebuild and start
docker-compose up -d --build
```

## 🌐 Network Architecture

All services communicate over `appointment-network`:

```
Frontend (nginx:80) → Backend (express:5001) → MongoDB (mongo:27017)
    ↓                      ↓                         ↓
localhost:3000      localhost:5001             localhost:27017
```

## 🔐 Environment Variables

### Backend (.env)
- `PORT=5001`
- `MONGODB_URI=mongodb://admin:password@mongodb:27017/appointments?authSource=admin`
- `JWT_SECRET=your_secret_key_change_in_production`
- `CORS_ORIGIN=http://localhost:3000`

### Frontend (.env)
- `REACT_APP_API_URL=http://localhost:5001/api`

## 📦 Volume Management

### View Volumes
```bash
docker volume ls
```

### Inspect Volume
```bash
docker volume inspect appointment_project_mongo-data
```

### Backup Database
```bash
docker exec appointment-db mongodump -u admin -p password --authenticationDatabase admin --out /backup
docker cp appointment-db:/backup ./backup
```

## 🎯 Production Deployment

For production, update:
1. Change MongoDB credentials
2. Use strong JWT_SECRET
3. Set NODE_ENV=production
4. Update CORS_ORIGIN to production domain
5. Consider using Docker secrets for sensitive data

## ✅ Health Checks

The docker-compose file includes health checks:
- **MongoDB**: Pings database every 10s
- **Backend**: HTTP check on /api/auth/me every 10s
- **Frontend**: Depends on backend health

Services start in order:
1. MongoDB (waits until healthy)
2. Backend (waits for MongoDB)
3. Frontend (waits for Backend)

## 🔄 Update Process

When updating code:
```bash
# Pull latest changes
git pull

# Rebuild and restart
docker-compose up -d --build

# View logs
docker-compose logs -f
```
