const TimeSlot = require('../models/TimeSlot');

// @desc    Create time slots (doctor only)
// @route   POST /api/slots/create
// @access  Private (Doctor)
exports.createSlots = async (req, res) => {
  try {
    const { date, slots } = req.body;
    const doctorId = req.user.id;

    // Validate input
    if (!date || !slots || !Array.isArray(slots) || slots.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide date and slots array'
      });
    }

    // Create slots array
    const slotsToCreate = slots.map(slot => ({
      doctorId,
      date: new Date(date),
      startTime: slot.startTime,
      endTime: slot.endTime,
      duration: slot.duration || 30,
      isAvailable: true
    }));

    // Create all slots
    const createdSlots = await TimeSlot.insertMany(slotsToCreate);

    res.status(201).json({
      success: true,
      message: 'Slots created successfully',
      slots: createdSlots
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get doctor's own slots
// @route   GET /api/slots/my
// @access  Private (Doctor)
exports.getMySlots = async (req, res) => {
  try {
    const doctorId = req.user.id;
    const { date, isAvailable } = req.query;

    // Build query
    const query = { doctorId };

    // Filter by date if provided
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }

    // Filter by availability if provided
    if (isAvailable !== undefined) {
      query.isAvailable = isAvailable === 'true';
    }

    const slots = await TimeSlot.find(query)
      .sort({ date: 1, startTime: 1 });

    res.status(200).json({
      success: true,
      count: slots.length,
      slots
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete a time slot
// @route   DELETE /api/slots/:id
// @access  Private (Doctor)
exports.deleteSlot = async (req, res) => {
  try {
    const slotId = req.params.id;
    const doctorId = req.user.id;

    // Find slot and verify ownership
    const slot = await TimeSlot.findById(slotId);

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Slot not found'
      });
    }

    // Check if slot belongs to the doctor
    if (slot.doctorId.toString() !== doctorId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this slot'
      });
    }

    // Check if slot is already booked
    if (!slot.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete a booked slot'
      });
    }

    await TimeSlot.findByIdAndDelete(slotId);

    res.status(200).json({
      success: true,
      message: 'Slot deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all doctors
// @route   GET /api/slots/doctors
// @access  Public
exports.getDoctors = async (req, res) => {
  try {
    const User = require('../models/User');

    const doctors = await User.find({ role: 'doctor' })
      .select('name specialization email');

    res.status(200).json({
      success: true,
      count: doctors.length,
      doctors
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
