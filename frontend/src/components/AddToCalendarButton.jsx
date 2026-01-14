import React, { useState, useEffect } from 'react';
import { openGoogleCalendar, downloadICSFile } from '../utils/googleCalendar';

/**
 * AddToCalendarButton Component
 * 
 * Displays a dropdown with options to add event to:
 * - Google Calendar (opens in new tab)
 * - Download .ics file (works with Apple Calendar, Outlook, etc.)
 * 
 * Tracks which hackathons were added to Google Calendar in localStorage
 * 
 * @param {Object} props
 * @param {Object} props.event - Event with title, description, startDate, endDate, location
 */
function AddToCalendarButton({ event }) {
    const [showDropdown, setShowDropdown] = useState(false);
    const [isAddedToGoogleCal, setIsAddedToGoogleCal] = useState(false);

    // Check localStorage on mount
    useEffect(() => {
        const addedEvents = JSON.parse(localStorage.getItem('googleCalendarEvents') || '[]');
        const isAdded = addedEvents.includes(event._id || event.id);
        setIsAddedToGoogleCal(isAdded);
    }, [event._id, event.id]);

    const handleGoogleCalendar = () => {
        openGoogleCalendar({
            title: event.title,
            description: event.description || `Hackathon: ${event.title}`,
            startDate: event.startDate,
            endDate: event.endDate,
            location: event.location?.venue || 'Online'
        });

        // Save to localStorage
        const addedEvents = JSON.parse(localStorage.getItem('googleCalendarEvents') || '[]');
        const eventId = event._id || event.id;
        if (!addedEvents.includes(eventId)) {
            addedEvents.push(eventId);
            localStorage.setItem('googleCalendarEvents', JSON.stringify(addedEvents));
        }
        setIsAddedToGoogleCal(true);
        setShowDropdown(false);
    };

    const handleDownloadICS = () => {
        downloadICSFile({
            title: event.title,
            description: event.description || `Hackathon: ${event.title}`,
            startDate: event.startDate,
            endDate: event.endDate,
            location: event.location?.venue || 'Online'
        });

        // Save to localStorage
        const addedEvents = JSON.parse(localStorage.getItem('googleCalendarEvents') || '[]');
        const eventId = event._id || event.id;
        if (!addedEvents.includes(eventId)) {
            addedEvents.push(eventId);
            localStorage.setItem('googleCalendarEvents', JSON.stringify(addedEvents));
        }
        setIsAddedToGoogleCal(true);
        setShowDropdown(false);
    };

    return (
        <div className="relative inline-block">
            <button
                onClick={() => setShowDropdown(!showDropdown)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${isAddedToGoogleCal
                        ? 'bg-green-600 hover:bg-green-700 text-white'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
            >
                {isAddedToGoogleCal ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                )}
                {isAddedToGoogleCal ? 'Added to Calendar' : 'Add to Calendar'}
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {showDropdown && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border z-50">
                    <button
                        onClick={handleGoogleCalendar}
                        className="flex items-center gap-3 w-full px-4 py-3 hover:bg-gray-50 rounded-t-lg"
                    >
                        {/* Google Calendar Icon */}
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12s4.48 10 10 10c1.35 0 2.63-.27 3.8-.75l-1.98-2.3c-.54.17-1.12.27-1.72.27-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7H22z" />
                            <path fill="#34A853" d="M12 17c2.76 0 5-2.24 5-5h-3c0 1.1-.9 2-2 2s-2-.9-2-2h-3c0 2.76 2.24 5 5 5z" />
                        </svg>
                        <span className="text-gray-700">Google Calendar</span>
                    </button>

                    <button
                        onClick={handleDownloadICS}
                        className="flex items-center gap-3 w-full px-4 py-3 hover:bg-gray-50 rounded-b-lg border-t"
                    >
                        {/* Download Icon */}
                        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        <span className="text-gray-700">Download .ics File</span>
                    </button>
                </div>
            )}

            {/* Click outside to close */}
            {showDropdown && (
                <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowDropdown(false)}
                />
            )}
        </div>
    );
}

export default AddToCalendarButton;
