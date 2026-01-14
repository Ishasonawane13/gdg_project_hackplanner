/**
 * Google Calendar Integration Utilities
 * 
 * This file provides helper functions for Google Calendar integration.
 * Two methods are available:
 * 1. Simple URL-based (no auth needed) - Opens Google Calendar with pre-filled event
 * 2. OAuth-based (requires setup) - Directly adds events to user's calendar
 */

/**
 * Generates a Google Calendar URL for adding an event
 * When user clicks this link, it opens Google Calendar with the event pre-filled
 * 
 * @param {Object} event - The event details
 * @param {string} event.title - Event title
 * @param {string} event.description - Event description
 * @param {Date|string} event.startDate - Start date
 * @param {Date|string} event.endDate - End date
 * @param {string} event.location - Event location (optional)
 * @returns {string} Google Calendar URL
 */
export const generateGoogleCalendarUrl = (event) => {
    const baseUrl = 'https://calendar.google.com/calendar/render';

    // Format dates to Google Calendar format (YYYYMMDDTHHmmssZ)
    const formatDate = (date) => {
        const d = new Date(date);
        return d.toISOString().replace(/-|:|\.\d{3}/g, '');
    };

    const params = new URLSearchParams({
        action: 'TEMPLATE',
        text: event.title,
        dates: `${formatDate(event.startDate)}/${formatDate(event.endDate)}`,
        details: event.description || '',
        location: event.location || '',
        sf: 'true', // Show as free
        output: 'xml'
    });

    return `${baseUrl}?${params.toString()}`;
};

/**
 * Opens Google Calendar in a new tab with the event pre-filled
 * @param {Object} event - The event details
 */
export const openGoogleCalendar = (event) => {
    const url = generateGoogleCalendarUrl(event);
    window.open(url, '_blank', 'noopener,noreferrer');
};

/**
 * Generate an ICS file for downloading (works with any calendar app)
 * @param {Object} event - The event details
 */
export const downloadICSFile = (event) => {
    const formatICSDate = (date) => {
        const d = new Date(date);
        return d.toISOString().replace(/-|:|\.\d{3}/g, '').slice(0, -1) + 'Z';
    };

    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//HackPlanner//EN
BEGIN:VEVENT
DTSTART:${formatICSDate(event.startDate)}
DTEND:${formatICSDate(event.endDate)}
SUMMARY:${event.title}
DESCRIPTION:${event.description || ''}
LOCATION:${event.location || ''}
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${event.title.replace(/\s+/g, '_')}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};
