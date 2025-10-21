import React, { useState, useEffect } from 'react';
import { format, addDays } from 'date-fns';
import slotService from '../../services/slotService';
import AppointmentCalendar from '../../components/common/Calendar';
import ConfirmModal from '../../components/common/ConfirmModal';

const ManageSlots = () => {
  // View mode: 'calendar' for bulk creation, 'list' for viewing existing
  const [viewMode, setViewMode] = useState('calendar');

  // For bulk creation
  const [selectedDates, setSelectedDates] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [timeSlots, setTimeSlots] = useState([{ startTime: '09:00', endTime: '09:30' }]);

  // For manual template generation
  const [manualStart, setManualStart] = useState('08:00');
  const [manualEnd, setManualEnd] = useState('17:00');
  const [slotDuration, setSlotDuration] = useState(30);

  // For viewing existing slots
  const [viewDate, setViewDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [existingSlots, setExistingSlots] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // For delete confirmation modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [slotToDelete, setSlotToDelete] = useState(null);

  useEffect(() => {
    if (viewMode === 'list') {
      fetchExistingSlots();
    }
  }, [viewDate, viewMode]);

  const fetchExistingSlots = async () => {
    try {
      const data = await slotService.getMySlots(viewDate);
      setExistingSlots(data.slots || []);
    } catch (error) {
      console.error('Error fetching slots:', error);
    }
  };

  // Handle date selection for bulk creation
  const handleDateClick = (date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const today = format(new Date(), 'yyyy-MM-dd');

    // Don't allow selecting past dates
    if (dateStr < today) {
      return;
    }

    if (selectedDates.includes(dateStr)) {
      setSelectedDates(selectedDates.filter(d => d !== dateStr));
    } else {
      setSelectedDates([...selectedDates, dateStr].sort());
    }
    setCurrentDate(date);
  };

  const addTimeSlot = () => {
    const lastSlot = timeSlots[timeSlots.length - 1];
    const newStart = lastSlot.endTime;
    const [hours, minutes] = newStart.split(':');
    const newEnd = `${hours}:${String(Number(minutes) + 30).padStart(2, '0')}`;

    setTimeSlots([...timeSlots, { startTime: newStart, endTime: newEnd }]);
  };

  const removeTimeSlot = (index) => {
    if (timeSlots.length > 1) {
      setTimeSlots(timeSlots.filter((_, i) => i !== index));
    }
  };

  const updateTimeSlot = (index, field, value) => {
    const updated = [...timeSlots];
    updated[index][field] = value;
    setTimeSlots(updated);
  };

  const clearSelectedDates = () => {
    setSelectedDates([]);
  };

  const selectWeekdays = () => {
    const dates = [];
    const today = new Date();

    for (let i = 0; i < 30; i++) {
      const date = addDays(today, i);
      const day = date.getDay();

      // Include Monday (1) through Saturday (6), exclude Sunday (0)
      if (day !== 0) {
        dates.push(format(date, 'yyyy-MM-dd'));
      }
    }

    setSelectedDates(dates);
  };

  const selectNextNDays = (n) => {
    const dates = [];
    const today = new Date();

    for (let i = 0; i < n; i++) {
      dates.push(format(addDays(today, i), 'yyyy-MM-dd'));
    }

    setSelectedDates(dates);
  };

  const handleBulkCreateSlots = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (selectedDates.length === 0) {
      setError('Please select at least one date');
      return;
    }

    const validSlots = timeSlots.filter(slot => slot.startTime && slot.endTime);
    if (validSlots.length === 0) {
      setError('Please add at least one valid time slot');
      return;
    }

    setLoading(true);

    try {
      let totalCreated = 0;

      // Create slots for each selected date
      for (const date of selectedDates) {
        try {
          await slotService.createSlots(date, validSlots);
          totalCreated += validSlots.length;
        } catch (error) {
          console.error(`Error creating slots for ${date}:`, error);
        }
      }

      setSuccess(
        `Successfully created ${totalCreated} slots across ${selectedDates.length} dates!`
      );
      setSelectedDates([]);
      setTimeSlots([{ startTime: '09:00', endTime: '09:30' }]);

      setTimeout(() => setSuccess(''), 5000);
    } catch (error) {
      setError('Failed to create some slots. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSlotClick = (slotId) => {
    setSlotToDelete(slotId);
    setShowDeleteModal(true);
  };

  const handleDeleteSlotConfirm = async () => {
    try {
      await slotService.deleteSlot(slotToDelete);
      setSuccess('Slot deleted successfully');
      fetchExistingSlots();
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to delete slot');
      setTimeout(() => setError(''), 3000);
    }
  };

  const applyTemplate = (template) => {
    switch (template) {
      case 'morning':
        setTimeSlots([
          { startTime: '08:00', endTime: '08:30' },
          { startTime: '08:30', endTime: '09:00' },
          { startTime: '09:00', endTime: '09:30' },
          { startTime: '09:30', endTime: '10:00' },
          { startTime: '10:00', endTime: '10:30' },
          { startTime: '10:30', endTime: '11:00' },
          { startTime: '11:00', endTime: '11:30' },
          { startTime: '11:30', endTime: '12:00' },
        ]);
        break;
      case 'afternoon':
        setTimeSlots([
          { startTime: '13:00', endTime: '13:30' },
          { startTime: '13:30', endTime: '14:00' },
          { startTime: '14:00', endTime: '14:30' },
          { startTime: '14:30', endTime: '15:00' },
          { startTime: '15:00', endTime: '15:30' },
          { startTime: '15:30', endTime: '16:00' },
          { startTime: '16:00', endTime: '16:30' },
          { startTime: '16:30', endTime: '17:00' },
        ]);
        break;
      case 'fullday':
        setTimeSlots([
          { startTime: '08:00', endTime: '08:30' },
          { startTime: '08:30', endTime: '09:00' },
          { startTime: '09:00', endTime: '09:30' },
          { startTime: '09:30', endTime: '10:00' },
          { startTime: '10:00', endTime: '10:30' },
          { startTime: '10:30', endTime: '11:00' },
          { startTime: '11:00', endTime: '11:30' },
          { startTime: '11:30', endTime: '12:00' },
          { startTime: '13:00', endTime: '13:30' },
          { startTime: '13:30', endTime: '14:00' },
          { startTime: '14:00', endTime: '14:30' },
          { startTime: '14:30', endTime: '15:00' },
          { startTime: '15:00', endTime: '15:30' },
          { startTime: '15:30', endTime: '16:00' },
          { startTime: '16:00', endTime: '16:30' },
          { startTime: '16:30', endTime: '17:00' },
        ]);
        break;
      default:
        break;
    }
  };

  const generateManualSlots = () => {
    const slots = [];
    const [startHour, startMin] = manualStart.split(':').map(Number);
    const [endHour, endMin] = manualEnd.split(':').map(Number);

    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;

    if (startMinutes >= endMinutes) {
      setError('End time must be after start time');
      setTimeout(() => setError(''), 3000);
      return;
    }

    let currentMinutes = startMinutes;

    while (currentMinutes < endMinutes) {
      const nextMinutes = currentMinutes + slotDuration;

      if (nextMinutes > endMinutes) break;

      const startH = Math.floor(currentMinutes / 60);
      const startM = currentMinutes % 60;
      const endH = Math.floor(nextMinutes / 60);
      const endM = nextMinutes % 60;

      slots.push({
        startTime: `${String(startH).padStart(2, '0')}:${String(startM).padStart(2, '0')}`,
        endTime: `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`,
      });

      currentMinutes = nextMinutes;
    }

    if (slots.length > 0) {
      setTimeSlots(slots);
      setSuccess(`Generated ${slots.length} slots`);
      setTimeout(() => setSuccess(''), 2000);
    } else {
      setError('Could not generate slots with these settings');
      setTimeout(() => setError(''), 3000);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Manage Time Slots</h1>

          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-4 py-2 rounded-md ${
                viewMode === 'calendar'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Bulk Create
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-4 py-2 rounded-md ${
                viewMode === 'list'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              View Existing
            </button>
          </div>
        </div>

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

        {viewMode === 'calendar' ? (
          // Bulk Creation Mode
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Calendar for Date Selection */}
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Select Dates ({selectedDates.length} selected)
              </h2>

              {/* Quick Date Selection */}
              <div className="mb-4 space-y-2">
                <p className="text-sm font-medium text-gray-700">Quick Select:</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => selectNextNDays(7)}
                    className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                  >
                    Next 7 Days
                  </button>
                  <button
                    type="button"
                    onClick={() => selectNextNDays(14)}
                    className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                  >
                    Next 14 Days
                  </button>
                  <button
                    type="button"
                    onClick={selectWeekdays}
                    className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                  >
                    Next 30 Days (No Sundays)
                  </button>
                  <button
                    type="button"
                    onClick={clearSelectedDates}
                    className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              <AppointmentCalendar
                selectedDate={currentDate}
                onDateChange={handleDateClick}
                availableDates={selectedDates}
              />

              {selectedDates.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Selected Dates:</p>
                  <div className="max-h-40 overflow-y-auto space-y-1">
                    {selectedDates.map((date) => (
                      <div
                        key={date}
                        className="flex justify-between items-center text-sm bg-gray-50 px-3 py-1 rounded"
                      >
                        <span>{new Date(date + 'T00:00:00').toLocaleDateString()}</span>
                        <button
                          onClick={() =>
                            setSelectedDates(selectedDates.filter(d => d !== date))
                          }
                          className="text-red-600 hover:text-red-800"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Time Slots Configuration */}
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Configure Time Slots
              </h2>

              {/* Templates */}
              <div className="mb-4">
                <p className="text-sm font-medium text-gray-700 mb-2">Quick Templates:</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => applyTemplate('morning')}
                    className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded hover:bg-green-200"
                  >
                    Morning (8:00-12:00)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyTemplate('afternoon')}
                    className="px-3 py-1 text-sm bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200"
                  >
                    Afternoon (1:00-5:00)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyTemplate('fullday')}
                    className="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded hover:bg-purple-200"
                  >
                    Full Day (8:00-5:00)
                  </button>
                </div>
              </div>

              {/* Manual Slot Generator */}
              <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-sm font-medium text-gray-700 mb-3">Or Generate Custom Slots:</p>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Start Time</label>
                    <input
                      type="time"
                      value={manualStart}
                      onChange={(e) => setManualStart(e.target.value)}
                      className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">End Time</label>
                    <input
                      type="time"
                      value={manualEnd}
                      onChange={(e) => setManualEnd(e.target.value)}
                      className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
                <div className="mb-3">
                  <label className="block text-xs text-gray-600 mb-1">Slot Duration (minutes)</label>
                  <select
                    value={slotDuration}
                    onChange={(e) => setSlotDuration(Number(e.target.value))}
                    className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value={15}>15 minutes</option>
                    <option value={20}>20 minutes</option>
                    <option value={30}>30 minutes</option>
                    <option value={45}>45 minutes</option>
                    <option value={60}>60 minutes</option>
                  </select>
                </div>
                <button
                  type="button"
                  onClick={generateManualSlots}
                  className="w-full px-3 py-2 text-sm bg-indigo-100 text-indigo-700 rounded hover:bg-indigo-200 font-medium"
                >
                  Generate Slots
                </button>
              </div>

              <form onSubmit={handleBulkCreateSlots}>
                <div className="space-y-2 mb-4 max-h-96 overflow-y-auto">
                  {timeSlots.map((slot, index) => (
                    <div key={index} className="flex gap-2 items-center">
                      <input
                        type="time"
                        value={slot.startTime}
                        onChange={(e) =>
                          updateTimeSlot(index, 'startTime', e.target.value)
                        }
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      />
                      <span className="text-gray-500">to</span>
                      <input
                        type="time"
                        value={slot.endTime}
                        onChange={(e) =>
                          updateTimeSlot(index, 'endTime', e.target.value)
                        }
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      />
                      {timeSlots.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeTimeSlot(index)}
                          className="px-2 py-1 text-red-600 hover:text-red-800"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={addTimeSlot}
                  className="w-full mb-4 px-4 py-2 border border-indigo-600 text-indigo-600 rounded-md hover:bg-indigo-50"
                >
                  + Add Time Slot
                </button>

                <div className="border-t pt-4">
                  <p className="text-sm text-gray-600 mb-2">
                    This will create {timeSlots.length} slot(s) for each of the {selectedDates.length} selected date(s)
                  </p>
                  <p className="text-lg font-semibold text-indigo-600 mb-4">
                    Total: {timeSlots.length * selectedDates.length} slots
                  </p>

                  <button
                    type="submit"
                    disabled={loading || selectedDates.length === 0}
                    className="w-full bg-indigo-600 text-white py-3 px-4 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 font-medium"
                  >
                    {loading ? 'Creating...' : `Create ${timeSlots.length * selectedDates.length} Slots`}
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          // View Existing Slots Mode
          <div className="bg-white shadow rounded-lg p-6">
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Date to View
              </label>
              <input
                type="date"
                value={viewDate}
                onChange={(e) => setViewDate(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Slots for {new Date(viewDate + 'T00:00:00').toLocaleDateString()}
            </h2>

            {existingSlots.length === 0 ? (
              <p className="text-gray-500">No slots available for this date</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {existingSlots.map((slot) => (
                  <div
                    key={slot._id}
                    className="flex justify-between items-center p-3 border border-gray-200 rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-gray-900">
                        {slot.startTime} - {slot.endTime}
                      </p>
                      <p className="text-sm text-gray-500">
                        {slot.isAvailable ? (
                          <span className="text-green-600">Available</span>
                        ) : (
                          <span className="text-red-600">Booked</span>
                        )}
                      </p>
                    </div>
                    {slot.isAvailable && (
                      <button
                        onClick={() => handleDeleteSlotClick(slot._id)}
                        className="px-2 py-1 text-sm text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteSlotConfirm}
        title="Delete Time Slot"
        message="Are you sure you want to delete this time slot?"
        confirmText="Yes, Delete"
        cancelText="Cancel"
        confirmStyle="danger"
      />
    </div>
  );
};

export default ManageSlots;
