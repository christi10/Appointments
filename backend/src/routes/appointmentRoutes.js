const express = require('express');
const {
  getAvailableSlots,
  bookAppointment,
  getAllAppointments,
  getMyAppointments,
  updateAppointmentStatus,
  cancelAppointment
} = require('../controllers/appointmentController');
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');

const router = express.Router();

// Public routes
router.get('/available', getAvailableSlots);

// Protected routes (Patient)
router.post('/book', protect, restrictTo('patient'), bookAppointment);
router.get('/my', protect, restrictTo('patient'), getMyAppointments);

// Protected routes (Doctor)
router.get('/all', protect, restrictTo('doctor'), getAllAppointments);
router.patch('/:id/status', protect, restrictTo('doctor'), updateAppointmentStatus);

// Protected routes (Both)
router.delete('/:id', protect, cancelAppointment);

module.exports = router;
