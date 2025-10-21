import React from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import './CalendarCustom.css';

/**
 * Calendar Component
 *
 * Why react-calendar?
 * - Lightweight (~30KB) compared to alternatives like react-big-calendar
 * - Easy to customize with CSS
 * - No external dependencies beyond React
 * - Good accessibility support
 * - Simple API for our use case (date selection)
 *
 * Integration:
 * - Receives available dates as props
 * - Highlights dates with available slots
 * - Calls onChange when user selects a date
 * - Can disable past dates and dates without slots
 */

const AppointmentCalendar = ({
  selectedDate,
  onDateChange,
  availableDates = [],
  minDate = new Date()
}) => {
  // Check if a date has available slots
  const isDateAvailable = (date) => {
    // Format date in local timezone to avoid UTC conversion issues
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    return availableDates.includes(dateStr);
  };

  // Add custom class to tiles based on availability
  const tileClassName = ({ date, view }) => {
    if (view === 'month') {
      if (isDateAvailable(date)) {
        return 'has-slots';
      }
      if (date < new Date(new Date().setHours(0, 0, 0, 0))) {
        return 'past-date';
      }
    }
    return null;
  };

  // Disable dates without slots (optional - you can remove this for a more lenient UX)
  const tileDisabled = ({ date, view }) => {
    if (view === 'month') {
      // Disable past dates
      if (date < new Date(new Date().setHours(0, 0, 0, 0))) {
        return true;
      }
      // Disable Sundays (day 0)
      if (date.getDay() === 0) {
        return true;
      }
    }
    return false;
  };

  return (
    <div className="calendar-wrapper">
      <Calendar
        onChange={onDateChange}
        value={selectedDate}
        minDate={minDate}
        tileClassName={tileClassName}
        tileDisabled={tileDisabled}
        className="custom-calendar"
      />
      <div className="calendar-legend mt-4 flex gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-200 border border-green-400 rounded"></div>
          <span>Available Slots</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-200 border border-blue-400 rounded"></div>
          <span>Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-200 border border-gray-300 rounded"></div>
          <span>No Slots</span>
        </div>
      </div>
    </div>
  );
};

export default AppointmentCalendar;
