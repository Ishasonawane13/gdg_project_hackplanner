
// Load Google API client library
let gapiLoaded = false;
let gisLoaded = false;
let tokenClient = null;

// Configuration - replace with your credentials
const CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID;
const API_KEY = process.env.REACT_APP_GOOGLE_API_KEY;
const DISCOVERY_DOC = 'https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest';
const SCOPES = 'https://www.googleapis.com/auth/calendar.events';

/**
 * Load the Google API client library script
 */
export const loadGoogleApi = () => {
    return new Promise((resolve, reject) => {
        // Check if already loaded
        if (window.gapi) {
            resolve();
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://apis.google.com/js/api.js';
        script.onload = () => {
            window.gapi.load('client', async () => {
                try {
                    await window.gapi.client.init({
                        apiKey: API_KEY,
                        discoveryDocs: [DISCOVERY_DOC],
                    });
                    gapiLoaded = true;
                    resolve();
                } catch (error) {
                    reject(error);
                }
            });
        };
        script.onerror = reject;
        document.head.appendChild(script);
    });
};

/**
 * Load the Google Identity Services library
 */
export const loadGoogleIdentityServices = () => {
    return new Promise((resolve, reject) => {
        // Check if already loaded
        if (window.google?.accounts) {
            initTokenClient();
            resolve();
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.onload = () => {
            initTokenClient();
            gisLoaded = true;
            resolve();
        };
        script.onerror = reject;
        document.head.appendChild(script);
    });
};

/**
 * Initialize the token client for OAuth
 */
const initTokenClient = () => {
    tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPES,
        callback: '', // Will be set when requesting token
    });
};

/**
 * Request access token (triggers Google sign-in popup)
 */
export const requestAccessToken = () => {
    return new Promise((resolve, reject) => {
        if (!tokenClient) {
            reject(new Error('Token client not initialized. Call loadGoogleIdentityServices first.'));
            return;
        }

        tokenClient.callback = (response) => {
            if (response.error) {
                reject(response);
            } else {
                resolve(response);
            }
        };

        // Check if we have a valid token
        if (window.gapi.client.getToken() === null) {
            // Prompt user to select account and consent
            tokenClient.requestAccessToken({ prompt: 'consent' });
        } else {
            // Skip consent if user already granted
            tokenClient.requestAccessToken({ prompt: '' });
        }
    });
};

/**
 * Add an event to Google Calendar
 * 
 * @param {Object} eventDetails - Event details
 * @param {string} eventDetails.title - Event title
 * @param {string} eventDetails.description - Event description
 * @param {Date|string} eventDetails.startDate - Start date
 * @param {Date|string} eventDetails.endDate - End date
 * @param {string} eventDetails.location - Event location
 * @returns {Promise<Object>} Created event details
 */
export const addEventToGoogleCalendar = async (eventDetails) => {
    // Ensure API is loaded
    if (!gapiLoaded) {
        await loadGoogleApi();
    }
    if (!gisLoaded) {
        await loadGoogleIdentityServices();
    }

    // Request access token if needed
    await requestAccessToken();

    // Create the event
    const event = {
        summary: eventDetails.title,
        description: eventDetails.description,
        location: eventDetails.location || '',
        start: {
            dateTime: new Date(eventDetails.startDate).toISOString(),
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
        end: {
            dateTime: new Date(eventDetails.endDate).toISOString(),
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
        reminders: {
            useDefault: false,
            overrides: [
                { method: 'email', minutes: 24 * 60 }, // 1 day before
                { method: 'popup', minutes: 60 }, // 1 hour before
            ],
        },
    };

    try {
        const response = await window.gapi.client.calendar.events.insert({
            calendarId: 'primary',
            resource: event,
        });
        return response.result;
    } catch (error) {
        console.error('Error adding event to Google Calendar:', error);
        throw error;
    }
};

/**
 * List upcoming events from user's Google Calendar
 * 
 * @param {number} maxResults - Maximum number of events to return
 * @returns {Promise<Array>} List of events
 */
export const listUpcomingEvents = async (maxResults = 10) => {
    if (!gapiLoaded) {
        await loadGoogleApi();
    }
    if (!gisLoaded) {
        await loadGoogleIdentityServices();
    }

    await requestAccessToken();

    try {
        const response = await window.gapi.client.calendar.events.list({
            calendarId: 'primary',
            timeMin: new Date().toISOString(),
            showDeleted: false,
            singleEvents: true,
            maxResults: maxResults,
            orderBy: 'startTime',
        });
        return response.result.items || [];
    } catch (error) {
        console.error('Error fetching events:', error);
        throw error;
    }
};

/**
 * Delete an event from Google Calendar
 * 
 * @param {string} eventId - The ID of the event to delete
 */
export const deleteGoogleCalendarEvent = async (eventId) => {
    if (!gapiLoaded) {
        await loadGoogleApi();
    }

    await requestAccessToken();

    try {
        await window.gapi.client.calendar.events.delete({
            calendarId: 'primary',
            eventId: eventId,
        });
    } catch (error) {
        console.error('Error deleting event:', error);
        throw error;
    }
};

/**
 * Sign out from Google
 */
export const signOutGoogle = () => {
    const token = window.gapi?.client?.getToken();
    if (token !== null) {
        window.google.accounts.oauth2.revoke(token.access_token);
        window.gapi.client.setToken('');
    }
};

/**
 * Check if user is currently signed in
 */
export const isSignedIn = () => {
    return window.gapi?.client?.getToken() !== null;
};
