/**
 * Seed Hackathons to Firestore
 * 
 * Run this component once to import hackathons from JSON to Firestore.
 * Access it at /seed in your app (temporarily add route).
 * 
 * Before using: Copy scraped_hackathons.json to frontend/public/ folder
 */

import React, { useState } from 'react';
import { collection, addDoc, getDocs, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';

function SeedFirestore() {
    const { user } = useAuth();
    const [status, setStatus] = useState('');
    const [loading, setLoading] = useState(false);
    const [scrapedData, setScrapedData] = useState(null);

    const loadData = async () => {
        try {
            // Fetch from public folder or backend API
            const response = await fetch('/scraped_hackathons.json');
            if (!response.ok) {
                // Try fetching from backend API
                const apiResponse = await fetch('http://localhost:5000/api/hackathons');
                if (apiResponse.ok) {
                    const data = await apiResponse.json();
                    setScrapedData(data);
                    setStatus(`Loaded ${data.length} hackathons from backend API`);
                    return data;
                }
                throw new Error('Could not load data');
            }
            const data = await response.json();
            setScrapedData(data);
            setStatus(`Loaded ${data.length} hackathons from JSON file`);
            return data;
        } catch (error) {
            setStatus('Error: Copy scraped_hackathons.json to frontend/public/ folder first!');
            return null;
        }
    };

    const seedHackathons = async () => {
        if (!user) {
            setStatus('Please sign in first!');
            return;
        }

        setLoading(true);

        // Load data if not already loaded
        let data = scrapedData;
        if (!data) {
            data = await loadData();
            if (!data) {
                setLoading(false);
                return;
            }
        }

        setStatus('Starting seed...');

        try {
            const hackathonsRef = collection(db, 'hackathons');

            // Check if data already exists
            const existing = await getDocs(hackathonsRef);
            if (existing.size > 0) {
                setStatus(`Database already has ${existing.size} hackathons. Clear first if you want to re-seed.`);
                setLoading(false);
                return;
            }

            let count = 0;
            for (const hackathon of data) {
                await addDoc(hackathonsRef, {
                    ...hackathon,
                    addedToRounds: false,
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp()
                });
                count++;
                setStatus(`Seeding... ${count}/${data.length}`);
            }

            setStatus(`✅ Successfully seeded ${count} hackathons!`);
        } catch (error) {
            console.error('Seed error:', error);
            setStatus(`❌ Error: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 max-w-md mx-auto">
            <h2 className="text-2xl font-bold mb-4">Seed Firestore Database</h2>
            <p className="text-gray-600 mb-4">
                This will import hackathons from your backend to Firestore.
            </p>

            <div className="flex gap-3 mb-4">
                <button
                    onClick={loadData}
                    disabled={loading}
                    className="px-4 py-2 rounded-lg font-medium bg-gray-200 hover:bg-gray-300"
                >
                    1. Load Data
                </button>

                <button
                    onClick={seedHackathons}
                    disabled={loading || !scrapedData}
                    className={`px-6 py-3 rounded-lg font-medium ${loading || !scrapedData
                        ? 'bg-gray-300 cursor-not-allowed'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                >
                    {loading ? 'Seeding...' : `2. Seed ${scrapedData?.length || 0} Hackathons`}
                </button>
            </div>

            {status && (
                <p className={`mt-4 p-3 rounded-lg ${status.includes('✅') ? 'bg-green-100 text-green-700' :
                    status.includes('❌') || status.includes('Error') ? 'bg-red-100 text-red-700' :
                        'bg-blue-100 text-blue-700'
                    }`}>
                    {status}
                </p>
            )}

            <div className="mt-6 p-4 bg-yellow-50 rounded-lg text-sm">
                <p className="font-medium text-yellow-800">📋 Instructions:</p>
                <ol className="list-decimal list-inside text-yellow-700 mt-2 space-y-1">
                    <li>Make sure your backend is running (npm start in backend)</li>
                    <li>Click "Load Data" to fetch from backend</li>
                    <li>Sign in with Google</li>
                    <li>Click "Seed" to copy to Firestore</li>
                </ol>
            </div>
        </div>
    );
}

export default SeedFirestore;
