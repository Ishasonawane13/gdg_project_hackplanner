/**
 * Firestore Database Service
 * 
 * Handles all database operations with Firebase Firestore.
 * Replaces the MongoDB/Express API calls.
 */

import {
    collection,
    doc,
    getDocs,
    getDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    serverTimestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';

// Collection references
const HACKATHONS_COLLECTION = 'hackathons';
const USER_ROUNDS_COLLECTION = 'userRounds';

/**
 * Get all hackathons
 */
export const getAllHackathons = async () => {
    try {
        const hackathonsRef = collection(db, HACKATHONS_COLLECTION);
        const q = query(hackathonsRef, orderBy('startDate', 'asc'));
        const snapshot = await getDocs(q);

        return snapshot.docs.map(doc => ({
            _id: doc.id,  // Keep _id for compatibility with existing components
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error('Error fetching hackathons:', error);
        throw error;
    }
};

/**
 * Get a single hackathon by ID
 */
export const getHackathonById = async (id) => {
    try {
        const docRef = doc(db, HACKATHONS_COLLECTION, id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            return { _id: docSnap.id, id: docSnap.id, ...docSnap.data() };
        }
        return null;
    } catch (error) {
        console.error('Error fetching hackathon:', error);
        throw error;
    }
};

/**
 * Create a new hackathon
 */
export const createHackathon = async (hackathonData) => {
    try {
        const hackathonsRef = collection(db, HACKATHONS_COLLECTION);
        const docRef = await addDoc(hackathonsRef, {
            ...hackathonData,
            addedToRounds: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        });

        return { _id: docRef.id, id: docRef.id, ...hackathonData };
    } catch (error) {
        console.error('Error creating hackathon:', error);
        throw error;
    }
};

/**
 * Add hackathon to user's rounds (per-user tracking)
 */
export const addToUserRounds = async (userId, hackathonId) => {
    try {
        const userRoundsRef = collection(db, USER_ROUNDS_COLLECTION);

        // Check if already added
        const q = query(
            userRoundsRef,
            where('userId', '==', userId),
            where('hackathonId', '==', hackathonId)
        );
        const existing = await getDocs(q);

        if (!existing.empty) {
            return { alreadyAdded: true };
        }

        // Add new entry
        await addDoc(userRoundsRef, {
            userId,
            hackathonId,
            addedAt: serverTimestamp()
        });

        return { success: true };
    } catch (error) {
        console.error('Error adding to rounds:', error);
        throw error;
    }
};

/**
 * Remove hackathon from user's rounds
 */
export const removeFromUserRounds = async (userId, hackathonId) => {
    try {
        const userRoundsRef = collection(db, USER_ROUNDS_COLLECTION);
        const q = query(
            userRoundsRef,
            where('userId', '==', userId),
            where('hackathonId', '==', hackathonId)
        );

        const snapshot = await getDocs(q);

        const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
        await Promise.all(deletePromises);

        return { success: true };
    } catch (error) {
        console.error('Error removing from rounds:', error);
        throw error;
    }
};

/**
 * Get user's saved rounds with hackathon details
 */
export const getUserRounds = async (userId) => {
    try {
        const userRoundsRef = collection(db, USER_ROUNDS_COLLECTION);
        const q = query(userRoundsRef, where('userId', '==', userId));
        const snapshot = await getDocs(q);

        // Get hackathon IDs
        const hackathonIds = snapshot.docs.map(doc => doc.data().hackathonId);

        if (hackathonIds.length === 0) {
            return [];
        }

        // Fetch hackathon details
        const hackathons = await Promise.all(
            hackathonIds.map(id => getHackathonById(id))
        );

        return hackathons.filter(h => h !== null).map(h => ({
            ...h,
            addedToRounds: true
        }));
    } catch (error) {
        console.error('Error fetching user rounds:', error);
        throw error;
    }
};

/**
 * Get hackathons with user's round status
 */
export const getHackathonsWithUserStatus = async (userId) => {
    try {
        // Get all hackathons
        const hackathons = await getAllHackathons();

        if (!userId) {
            return hackathons.map(h => ({ ...h, addedToRounds: false }));
        }

        // Get user's rounds
        const userRoundsRef = collection(db, USER_ROUNDS_COLLECTION);
        const q = query(userRoundsRef, where('userId', '==', userId));
        const snapshot = await getDocs(q);

        const userHackathonIds = new Set(
            snapshot.docs.map(doc => doc.data().hackathonId)
        );

        // Mark hackathons that are in user's rounds
        return hackathons.map(hackathon => ({
            ...hackathon,
            addedToRounds: userHackathonIds.has(hackathon.id)
        }));
    } catch (error) {
        console.error('Error fetching hackathons with status:', error);
        throw error;
    }
};

/**
 * Batch import hackathons (for seeding/migration)
 */
export const batchImportHackathons = async (hackathons) => {
    try {
        const hackathonsRef = collection(db, HACKATHONS_COLLECTION);

        const promises = hackathons.map(hackathon =>
            addDoc(hackathonsRef, {
                ...hackathon,
                addedToRounds: false,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            })
        );

        await Promise.all(promises);
        return { success: true, count: hackathons.length };
    } catch (error) {
        console.error('Error batch importing:', error);
        throw error;
    }
};
