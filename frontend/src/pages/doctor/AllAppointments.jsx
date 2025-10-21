import React, { useState, useEffect } from 'react';
import appointmentService from '../../services/appointmentService';

const AllAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchAppointments();
  }, [filter]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const data = await appointmentService.getAllAppointments(
        filter === 'all' ? null : filter
      );
      setAppointments(data.appointments || []);
    } catch (error) {
      setError('Failed to fetch appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (appointmentId, newStatus) => {
    try {
      await appointmentService.updateAppointmentStatus(appointmentId, newStatus);
      setSuccess(`Appointment marked as ${newStatus}`);
      fetchAppointments();
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to update appointment');
      setTimeout(() => setError(''), 3000);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Check if appointment date is today or in the past (can be completed)
  const canCompleteAppointment = (appointmentDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const apptDate = new Date(appointmentDate);
    apptDate.setHours(0, 0, 0, 0);

    return apptDate <= today;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">All Appointments</h1>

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

        {/* Filter Tabs */}
        <div className="mb-6 flex space-x-4 border-b border-gray-200">
          <button
            onClick={() => setFilter('all')}
            className={`pb-2 px-1 ${
              filter === 'all'
                ? 'border-b-2 border-indigo-600 text-indigo-600 font-medium'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('scheduled')}
            className={`pb-2 px-1 ${
              filter === 'scheduled'
                ? 'border-b-2 border-indigo-600 text-indigo-600 font-medium'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Scheduled
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`pb-2 px-1 ${
              filter === 'completed'
                ? 'border-b-2 border-indigo-600 text-indigo-600 font-medium'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Completed
          </button>
          <button
            onClick={() => setFilter('cancelled')}
            className={`pb-2 px-1 ${
              filter === 'cancelled'
                ? 'border-b-2 border-indigo-600 text-indigo-600 font-medium'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Cancelled
          </button>
        </div>

        {/* Appointments List */}
        <div className="bg-white shadow rounded-lg">
          {appointments.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              No appointments found
            </div>
          ) : (
            <ul className="divide-y divide-gray-200">
              {appointments.map((appointment) => (
                <li key={appointment._id} className="p-6 hover:bg-gray-50">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-medium text-gray-900">
                          {appointment.patientName}
                        </h3>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                            appointment.status
                          )}`}
                        >
                          {appointment.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm text-gray-700">
                        <div>
                          <p>
                            <span className="font-medium">Date:</span>{' '}
                            {new Date(appointment.slotId?.date).toLocaleDateString()}
                          </p>
                          <p>
                            <span className="font-medium">Time:</span>{' '}
                            {appointment.slotId?.startTime} - {appointment.slotId?.endTime}
                          </p>
                        </div>
                        <div>
                          <p>
                            <span className="font-medium">Contact:</span>{' '}
                            {appointment.contactInfo}
                          </p>
                          <p>
                            <span className="font-medium">Patient Email:</span>{' '}
                            {appointment.patientId?.email}
                          </p>
                        </div>
                      </div>

                      <div className="mt-2">
                        <p className="text-sm">
                          <span className="font-medium text-gray-700">Reason:</span>{' '}
                          <span className="text-gray-600">{appointment.reason}</span>
                        </p>
                      </div>

                      <p className="text-xs text-gray-400 mt-2">
                        Booked on: {new Date(appointment.bookedAt).toLocaleString()}
                      </p>
                    </div>

                    {appointment.status === 'scheduled' && (
                      <div className="ml-4 flex flex-col gap-2">
                        {canCompleteAppointment(appointment.slotId?.date) ? (
                          <button
                            onClick={() => handleUpdateStatus(appointment._id, 'completed')}
                            className="px-4 py-2 border border-blue-300 rounded-md text-sm font-medium text-blue-700 hover:bg-blue-50"
                          >
                            Mark Completed
                          </button>
                        ) : (
                          <button
                            disabled
                            title="Cannot complete future appointments"
                            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-400 cursor-not-allowed"
                          >
                            Mark Completed
                          </button>
                        )}
                        <button
                          onClick={() => handleUpdateStatus(appointment._id, 'cancelled')}
                          className="px-4 py-2 border border-red-300 rounded-md text-sm font-medium text-red-700 hover:bg-red-50"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default AllAppointments;
