import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import appointmentService from '../../services/appointmentService';
import slotService from '../../services/slotService';

const PatientDashboard = () => {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [doctorsData, appointmentsData] = await Promise.all([
        slotService.getDoctors(),
        appointmentService.getMyAppointments('scheduled'),
      ]);

      setDoctors(doctorsData.doctors || []);
      setUpcomingAppointments(appointmentsData.appointments || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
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
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          Welcome, {user.name}!
        </h1>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Link
            to="/patient/book"
            className="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow"
          >
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900">Book Appointment</h3>
              <p className="mt-2 text-sm text-gray-500">
                Find available time slots and book an appointment with a doctor
              </p>
            </div>
          </Link>

          <Link
            to="/patient/appointments"
            className="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow"
          >
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900">My Appointments</h3>
              <p className="mt-2 text-sm text-gray-500">
                View and manage your upcoming and past appointments
              </p>
            </div>
          </Link>
        </div>

        {/* Upcoming Appointments */}
        <div className="bg-white shadow rounded-lg mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Upcoming Appointments</h2>
          </div>
          <div className="p-6">
            {upcomingAppointments.length === 0 ? (
              <p className="text-gray-500">No upcoming appointments</p>
            ) : (
              <div className="space-y-4">
                {upcomingAppointments.map((appointment) => (
                  <div
                    key={appointment._id}
                    className="border border-gray-200 rounded-lg p-4"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium text-gray-900">
                          Dr. {appointment.doctorId?.name}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {appointment.doctorId?.specialization}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          {new Date(appointment.slotId?.date).toLocaleDateString()} at{' '}
                          {appointment.slotId?.startTime}
                        </p>
                      </div>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {appointment.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Available Doctors */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Available Doctors</h2>
          </div>
          <div className="p-6">
            {doctors.length === 0 ? (
              <p className="text-gray-500">No doctors available</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {doctors.map((doctor) => (
                  <div key={doctor._id} className="border border-gray-200 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900">{doctor.name}</h3>
                    <p className="text-sm text-gray-500">{doctor.specialization}</p>
                    <p className="text-sm text-gray-400 mt-1">{doctor.email}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
