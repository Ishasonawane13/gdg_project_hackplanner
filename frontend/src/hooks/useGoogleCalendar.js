import { useState, useEffect, useCallback } from 'react';
import {
    loadGoogleApi,
    loadGoogleIdentityServices,
    addEventToGoogleCalendar,
    listUpcomingEvents,
    signOutGoogle,
    isSignedIn
} from '../services/googleCalendarApi';

/**
 * Custom hook for Google Calendar integration
 * 
 * Usage:
 * const { isReady, isAuthenticated, addEvent, signIn, signOut, loading, error } = useGoogleCalendar();
 * 
 * @returns {Object} Google Calendar methods and state
 */
function useGoogleCalendar() {
    const [isReady, setIsReady] = useState(false);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Initialize Google APIs on mount
    useEffect(() => {
        const initApis = async () => {
            try {
                setLoading(true);
                await Promise.all([
                    loadGoogleApi(),
                    loadGoogleIdentityServices()
                ]);
                setIsReady(true);
                setIsAuthenticated(isSignedIn());
            } catch (err) {
                console.error('Failed to initialize Google APIs:', err);
                setError('Failed to load Google Calendar. Please check your internet connection.');
            } finally {
                setLoading(false);
            }
        };

        // Only load if CLIENT_ID is configured
        if (process.env.REACT_APP_GOOGLE_CLIENT_ID) {
            initApis();
        } else {
            console.warn('Google Calendar: REACT_APP_GOOGLE_CLIENT_ID not set');
        }
    }, []);

    /**
     * Add an event to Google Calendar
     */
    const addEvent = useCallback(async (eventDetails) => {
        setLoading(true);
        setError(null);

        try {
            const result = await addEventToGoogleCalendar(eventDetails);
            setIsAuthenticated(true);
            return result;
        } catch (err) {
            setError(err.message || 'Failed to add event to calendar');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Get upcoming events from calendar
     */
    const getEvents = useCallback(async (maxResults = 10) => {
        setLoading(true);
        setError(null);

        try {
            const events = await listUpcomingEvents(maxResults);
            setIsAuthenticated(true);
            return events;
        } catch (err) {
            setError(err.message || 'Failed to fetch events');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Sign out from Google
     */
    const signOut = useCallback(() => {
        signOutGoogle();
        setIsAuthenticated(false);
    }, []);

    return {
        isReady,
        isAuthenticated,
        loading,
        error,
        addEvent,
        getEvents,
        signOut
    };
}

export default useGoogleCalendar;
