require('dotenv').config();
const express = require('express');
const cors = require('cors');

// Use Firebase instead of MongoDB
const { initializeFirebase } = require('./config/firebaseAdmin');

const app = express();

// Initialize Firebase
initializeFirebase();

app.use(cors());
app.use(express.json());

app.use('/api/hackathons', require('./routes/hackathonRoutes'));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Server listening on port: ${PORT}`);
    console.log(`📦 Using Firebase Firestore as database`);
});