const Appointment = require('../models/Appointment');
const TimeSlot = require('../models/TimeSlot');

// @desc    Get available slots
// @route   GET /api/appointments/available
// @access  Public
exports.getAvailableSlots = async (req, res) => {
  try {
    const { date, doctorId } = req.query;

    const query = { isAvailable: true };

    // Filter by date if provided
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }

    // Filter by doctor if provided
    if (doctorId) {
      query.doctorId = doctorId;
    }

    const slots = await TimeSlot.find(query)
      .populate('doctorId', 'name specialization email')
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

// @desc    Book an appointment
// @route   POST /api/appointments/book
// @access  Private (Patient)
exports.bookAppointment = async (req, res) => {
  try {
    const { slotId, patientName, contactInfo, reason } = req.body;
    const patientId = req.user.id;

    // Validate input
    if (!slotId || !patientName || !contactInfo || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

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

    // Populate appointment with slot and doctor details
    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('slotId')
      .populate('doctorId', 'name specialization email')
      .populate('patientId', 'name email phone');

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      appointment: populatedAppointment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all appointments (Doctor only)
// @route   GET /api/appointments/all
// @access  Private (Doctor)
exports.getAllAppointments = async (req, res) => {
  try {
    const doctorId = req.user.id;
    const { status } = req.query;

    const query = { doctorId };

    // Filter by status if provided
    if (status) {
      query.status = status;
    }

    const appointments = await Appointment.find(query)
      .populate('slotId')
      .populate('patientId', 'name email phone')
      .sort({ bookedAt: -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get patient's own appointments
// @route   GET /api/appointments/my
// @access  Private (Patient)
exports.getMyAppointments = async (req, res) => {
  try {
    const patientId = req.user.id;
    const { status } = req.query;

    const query = { patientId };

    // Filter by status if provided
    if (status) {
      query.status = status;
    }

    const appointments = await Appointment.find(query)
      .populate('slotId')
      .populate('doctorId', 'name specialization email')
      .sort({ bookedAt: -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update appointment status (Doctor only)
// @route   PATCH /api/appointments/:id/status
// @access  Private (Doctor)
exports.updateAppointmentStatus = async (req, res) => {
  try {
    const appointmentId = req.params.id;
    const { status } = req.body;
    const doctorId = req.user.id;

    // Validate status
    if (!['scheduled', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value'
      });
    }

    // Find appointment
    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check if appointment belongs to the doctor
    if (appointment.doctorId.toString() !== doctorId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this appointment'
      });
    }

    // Update status
    appointment.status = status;
    await appointment.save();

    // If cancelled, make the slot available again
    if (status === 'cancelled') {
      await TimeSlot.findByIdAndUpdate(appointment.slotId, {
        isAvailable: true
      });
    }

    const updatedAppointment = await Appointment.findById(appointmentId)
      .populate('slotId')
      .populate('doctorId', 'name specialization email')
      .populate('patientId', 'name email phone');

    res.status(200).json({
      success: true,
      message: 'Appointment status updated',
      appointment: updatedAppointment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Cancel appointment
// @route   DELETE /api/appointments/:id
// @access  Private
exports.cancelAppointment = async (req, res) => {
  try {
    const appointmentId = req.params.id;
    const userId = req.user.id;

    // Find appointment
    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check if user is authorized (patient who booked or doctor)
    const isPatient = appointment.patientId.toString() === userId;
    const isDoctor = appointment.doctorId.toString() === userId;

    if (!isPatient && !isDoctor) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this appointment'
      });
    }

    // Update status to cancelled instead of deleting
    appointment.status = 'cancelled';
    await appointment.save();

    // Make the slot available again
    await TimeSlot.findByIdAndUpdate(appointment.slotId, {
      isAvailable: true
    });

    res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
