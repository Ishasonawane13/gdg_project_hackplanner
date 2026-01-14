import { Link, useNavigate } from 'react-router-dom';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

function Navbar() {
    const { user, signInWithGoogle, signOut } = useAuth();
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [scraping, setScraping] = useState(false);
    const [scrapeMessage, setScrapeMessage] = useState('');
    const navigate = useNavigate();

    const handleScrape = async () => {
        if (scraping) return;

        setScraping(true);
        setScrapeMessage('Starting scraper...');

        try {
            // Get Firebase ID token for current user
            const idToken = user && user.getIdToken ? await user.getIdToken() : (user && user.stsTokenManager && user.stsTokenManager.accessToken);
            const response = await fetch('http://localhost:5000/api/hackathons/scrape', {
                method: 'POST',
                headers: {
                    'Authorization': idToken ? `Bearer ${idToken}` : ''
                }
            });
            const data = await response.json();
            setScrapeMessage(data.message);

            // Poll for completion
            const checkStatus = setInterval(async () => {
                try {
                    const statusRes = await fetch('http://localhost:5000/api/hackathons/scrape/status');
                    const status = await statusRes.json();

                    if (!status.running) {
                        clearInterval(checkStatus);
                        setScraping(false);
                        if (status.lastResult?.success) {
                            setScrapeMessage('Scraping complete! Refreshing...');
                            // Refresh the page to show new data
                            setTimeout(() => {
                                window.location.reload();
                            }, 1000);
                        } else {
                            setScrapeMessage('Scraping failed. Check console.');
                        }
                    }
                } catch (err) {
                    clearInterval(checkStatus);
                    setScraping(false);
                }
            }, 2000);

        } catch (error) {
            setScrapeMessage('Error: Backend not running');
            setScraping(false);
        }
    };

    return (
        <nav className="bg-white border-b border-gray-200 shadow-sm px-6 py-4">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
                {/* Logo */}
                <Link to="/" className="text-2xl font-bold text-blue-600 hover:text-blue-700 transition-colors">
                    HackPlanner
                </Link>

                {/* Navigation Links */}
                <div className="flex items-center gap-4">
                    <Link
                        to="/"
                        className="text-gray-600 hover:text-blue-600 font-medium transition-colors"
                    >
                        All Sources
                    </Link>
                    <Link
                        to="/my-rounds"
                        className="text-gray-600 hover:text-blue-600 font-medium transition-colors"
                    >
                        My Rounds
                    </Link>
                    <Link
                        to="/calendar"
                        className="text-gray-600 hover:text-blue-600 font-medium transition-colors"
                    >
                        Calendar
                    </Link>

                    {/* Scrape Button (only for logged-in users) */}
                    {user && (
                        <button
                            onClick={handleScrape}
                            disabled={scraping}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${scraping
                                    ? 'bg-yellow-100 text-yellow-700 cursor-wait'
                                    : 'bg-green-600 text-white hover:bg-green-700'
                                }`}
                            title={scrapeMessage || 'Fetch latest hackathons from Unstop'}
                        >
                            {scraping ? (
                                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            ) : (
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                            )}
                            {scraping ? 'Scraping...' : 'Scrape'}
                        </button>
                    )}

                    {/* Auth Button */}
                    {user ? (
                        <div className="relative">
                            <button
                                onClick={() => setShowUserMenu(!showUserMenu)}
                                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                            >
                                <img
                                    src={user.photoURL || 'https://via.placeholder.com/32'}
                                    alt={user.displayName}
                                    className="w-8 h-8 rounded-full"
                                />
                                <span className="text-gray-700 font-medium hidden sm:block">
                                    {user.displayName?.split(' ')[0]}
                                </span>
                                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>

                            {showUserMenu && (
                                <>
                                    <div
                                        className="fixed inset-0 z-40"
                                        onClick={() => setShowUserMenu(false)}
                                    />
                                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border z-50">
                                        <div className="px-4 py-3 border-b">
                                            <p className="text-sm font-medium text-gray-900">{user.displayName}</p>
                                            <p className="text-xs text-gray-500 truncate">{user.email}</p>
                                        </div>
                                        <button
                                            onClick={() => {
                                                signOut();
                                                setShowUserMenu(false);
                                            }}
                                            className="w-full px-4 py-3 text-left text-red-600 hover:bg-gray-50 rounded-b-lg"
                                        >
                                            Sign Out
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    ) : (
                        <button
                            onClick={signInWithGoogle}
                            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                            </svg>
                            <span className="text-gray-700 font-medium">Sign In</span>
                        </button>
                    )}
                </div>
            </div>
        </nav>
    );
}

export default Navbar;