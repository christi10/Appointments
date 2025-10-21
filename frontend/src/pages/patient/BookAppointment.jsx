import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import appointmentService from '../../services/appointmentService';
import slotService from '../../services/slotService';
import AppointmentCalendar from '../../components/common/Calendar';

const BookAppointment = () => {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [availableSlots, setAvailableSlots] = useState([]);
  const [availableDates, setAvailableDates] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [formData, setFormData] = useState({
    patientName: '',
    contactInfo: '',
    reason: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    fetchDoctors();
    fetchAvailableDates();
  }, []);

  useEffect(() => {
    fetchAvailableDates();
  }, [selectedDoctor]);

  useEffect(() => {
    if (selectedDate) {
      fetchAvailableSlots();
    }
  }, [selectedDate, selectedDoctor]);

  const fetchDoctors = async () => {
    try {
      const data = await slotService.getDoctors();
      setDoctors(data.doctors || []);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    }
  };

  const fetchAvailableDates = async () => {
    try {
      // Fetch all available slots for the next 60 days
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + 60);

      const uniqueDates = new Set();

      // Fetch slots in batches for better performance
      for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
        const dateStr = format(d, 'yyyy-MM-dd');
        try {
          const data = await appointmentService.getAvailableSlots(
            dateStr,
            selectedDoctor || null
          );
          if (data.slots && data.slots.length > 0) {
            uniqueDates.add(dateStr);
          }
        } catch (error) {
          // Skip dates with errors
        }
      }

      setAvailableDates(Array.from(uniqueDates));
    } catch (error) {
      console.error('Error fetching available dates:', error);
    }
  };

  const fetchAvailableSlots = async () => {
    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const data = await appointmentService.getAvailableSlots(
        dateStr,
        selectedDoctor || null
      );
      setAvailableSlots(data.slots || []);
    } catch (error) {
      console.error('Error fetching slots:', error);
    }
  };

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setSelectedSlot(null);
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!selectedSlot) {
      setError('Please select a time slot');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await appointmentService.bookAppointment({
        slotId: selectedSlot._id,
        ...formData,
      });

      setSuccess('Appointment booked successfully!');
      setTimeout(() => {
        navigate('/patient/appointments');
      }, 2000);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to book appointment');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Book Appointment</h1>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
            {success}
          </div>
        )}

        <div className="bg-white shadow rounded-lg p-6">
          {/* Doctor Filter */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Doctor (Optional)
            </label>
            <select
              value={selectedDoctor}
              onChange={(e) => setSelectedDoctor(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">All Doctors</option>
              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id}>
                  Dr. {doctor.name} - {doctor.specialization}
                </option>
              ))}
            </select>
          </div>

          {/* Calendar */}
          <div className="mb-6">
            <h2 className="text-lg font-medium text-gray-900 mb-3">Select Date</h2>
            <AppointmentCalendar
              selectedDate={selectedDate}
              onDateChange={handleDateChange}
              availableDates={availableDates}
            />
          </div>

          {/* Available Slots */}
          <div className="mb-6">
            <h2 className="text-lg font-medium text-gray-900 mb-3">Available Time Slots</h2>
            {availableSlots.length === 0 ? (
              <p className="text-gray-500">No available slots for selected date</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {availableSlots.map((slot) => (
                  <button
                    key={slot._id}
                    onClick={() => setSelectedSlot(slot)}
                    className={`p-3 border rounded-lg text-center transition-colors ${
                      selectedSlot?._id === slot._id
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'border-gray-300 hover:border-indigo-500'
                    }`}
                  >
                    <div className="text-sm font-medium">
                      {slot.startTime} - {slot.endTime}
                    </div>
                    <div className="text-xs mt-1">
                      Dr. {slot.doctorId?.name}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Booking Form */}
          {selectedSlot && (
            <form onSubmit={handleBooking} className="space-y-4 border-t pt-6">
              <h2 className="text-lg font-medium text-gray-900 mb-3">Appointment Details</h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Name
                </label>
                <input
                  type="text"
                  name="patientName"
                  required
                  value={formData.patientName}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contact Info (Email or Phone)
                </label>
                <input
                  type="text"
                  name="contactInfo"
                  required
                  value={formData.contactInfo}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for Visit
                </label>
                <textarea
                  name="reason"
                  required
                  rows="3"
                  value={formData.reason}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400"
              >
                {loading ? 'Booking...' : 'Confirm Booking'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookAppointment;
