import api from './api';

const slotService = {
  // Get all doctors
  getDoctors: async () => {
    const response = await api.get('/slots/doctors');
    return response.data;
  },

  // Create slots (doctor)
  createSlots: async (date, slots) => {
    const response = await api.post('/slots/create', { date, slots });
    return response.data;
  },

  // Get doctor's own slots
  getMySlots: async (date = null, isAvailable = null) => {
    const params = {};
    if (date) params.date = date;
    if (isAvailable !== null) params.isAvailable = isAvailable;

    const response = await api.get('/slots/my', { params });
    return response.data;
  },

  // Delete slot
  deleteSlot: async (slotId) => {
    const response = await api.delete(`/slots/${slotId}`);
    return response.data;
  },
};

export default slotService;
