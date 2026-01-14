const admin = require('firebase-admin');
const path = require('path');

let db = null;
let initialized = false;

function initializeFirebase() {
    if (initialized) {
        return db;
    }

    try {
        const serviceAccountPath = path.join(__dirname, 'serviceAccountKey.json');
        const serviceAccount = require(serviceAccountPath);

        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount)
        });

        db = admin.firestore();
        initialized = true;
        console.log('✅ Firebase Admin SDK initialized successfully');
        return db;
    } catch (error) {
        console.error('❌ Firebase Admin initialization failed:', error.message);
        console.log('');
        console.log('📋 To fix this:');
        console.log('   1. Go to Firebase Console → Project Settings → Service accounts');
        console.log('   2. Click "Generate new private key"');
        console.log('   3. Save as: backend/config/serviceAccountKey.json');
        console.log('');
        return null;
    }
}

function getFirestore() {
    if (!db) {
        initializeFirebase();
    }
    return db;
}

module.exports = { initializeFirebase, getFirestore, admin };
