const express = require('express');
const {
  createSlots,
  getMySlots,
  deleteSlot,
  getDoctors
} = require('../controllers/slotController');
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');

const router = express.Router();

// Public routes
router.get('/doctors', getDoctors);

// Protected routes (Doctor only)
router.post('/create', protect, restrictTo('doctor'), createSlots);
router.get('/my', protect, restrictTo('doctor'), getMySlots);
router.delete('/:id', protect, restrictTo('doctor'), deleteSlot);

module.exports = router;
