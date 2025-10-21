import api from './api';

const appointmentService = {
  // Get available slots
  getAvailableSlots: async (date = null, doctorId = null) => {
    const params = {};
    if (date) params.date = date;
    if (doctorId) params.doctorId = doctorId;

    const response = await api.get('/appointments/available', { params });
    return response.data;
  },

  // Book appointment
  bookAppointment: async (appointmentData) => {
    const response = await api.post('/appointments/book', appointmentData);
    return response.data;
  },

  // Get patient's appointments
  getMyAppointments: async (status = null) => {
    const params = status ? { status } : {};
    const response = await api.get('/appointments/my', { params });
    return response.data;
  },

  // Get all appointments (doctor)
  getAllAppointments: async (status = null) => {
    const params = status ? { status } : {};
    const response = await api.get('/appointments/all', { params });
    return response.data;
  },

  // Update appointment status (doctor)
  updateAppointmentStatus: async (appointmentId, status) => {
    const response = await api.patch(`/appointments/${appointmentId}/status`, { status });
    return response.data;
  },

  // Cancel appointment
  cancelAppointment: async (appointmentId) => {
    const response = await api.delete(`/appointments/${appointmentId}`);
    return response.data;
  },
};

export default appointmentService;
