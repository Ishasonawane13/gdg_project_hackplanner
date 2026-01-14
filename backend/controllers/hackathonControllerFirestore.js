const { getFirestore } = require('../config/firebaseAdmin');

const HACKATHONS_COLLECTION = 'hackathons';

exports.getAllHackathon = async (req, res) => {
    try {
        const db = getFirestore();
        if (!db) {
            return res.status(500).json({ error: 'Database not initialized' });
        }

        const snapshot = await db.collection(HACKATHONS_COLLECTION)
            .orderBy('startDate', 'asc')
            .get();

        const hackathons = snapshot.docs.map(doc => ({
            _id: doc.id,
            id: doc.id,
            ...doc.data()
        }));

        res.json(hackathons);
    } catch (error) {
        console.error('Error fetching hackathons:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

exports.createHackathon = async (req, res) => {
    try {
        const db = getFirestore();
        if (!db) {
            return res.status(500).json({ error: 'Database not initialized' });
        }

        const hackathonData = {
            ...req.body,
            addedToRounds: false,
            createdAt: new Date(),
            updatedAt: new Date()
        };

        const docRef = await db.collection(HACKATHONS_COLLECTION).add(hackathonData);

        res.status(201).json({
            _id: docRef.id,
            id: docRef.id,
            ...hackathonData
        });
    } catch (error) {
        console.error('Error creating hackathon:', error);
        res.status(500).json({ error: 'Server error' });
    }
};



exports.addToCalendar = async (req, res) => {
    try {
        const db = getFirestore();
        if (!db) {
            return res.status(500).json({ error: 'Database not initialized' });
        }

        const docRef = db.collection(HACKATHONS_COLLECTION).doc(req.params.id);
        await docRef.update({
            addedToRounds: true,
            updatedAt: new Date()
        });

        const doc = await docRef.get();
        res.json({ _id: doc.id, id: doc.id, ...doc.data() });
    } catch (error) {
        console.error('Error adding to calendar:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

exports.removeFromCalendar = async (req, res) => {
    try {
        const db = getFirestore();
        if (!db) {
            return res.status(500).json({ error: 'Database not initialized' });
        }

        const docRef = db.collection(HACKATHONS_COLLECTION).doc(req.params.id);
        await docRef.update({
            addedToRounds: false,
            updatedAt: new Date()
        });

        const doc = await docRef.get();
        res.json({ _id: doc.id, id: doc.id, ...doc.data() });
    } catch (error) {
        console.error('Error removing from calendar:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

exports.getMyRounds = async (req, res) => {
    try {
        const db = getFirestore();
        if (!db) {
            return res.status(500).json({ error: 'Database not initialized' });
        }

        const snapshot = await db.collection(HACKATHONS_COLLECTION)
            .where('addedToRounds', '==', true)
            .get();

        const rounds = snapshot.docs.map(doc => ({
            _id: doc.id,
            id: doc.id,
            ...doc.data()
        }));

        res.json(rounds);
    } catch (error) {
        console.error('Error fetching rounds:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

exports.batchImportHackathons = async (hackathons) => {
    try {
        const db = getFirestore();
        if (!db) {
            throw new Error('Database not initialized');
        }

        const batch = db.batch();
        const collectionRef = db.collection(HACKATHONS_COLLECTION);

        let insertedCount = 0;
        let updatedCount = 0;

        for (const hackathon of hackathons) {

            const existing = await collectionRef
                .where('title', '==', hackathon.title)
                .limit(1)
                .get();

            if (existing.empty) {
                
                const newDocRef = collectionRef.doc();
                batch.set(newDocRef, {
                    ...hackathon,
                    addedToRounds: false,
                    createdAt: new Date(),
                    updatedAt: new Date()
                });
                insertedCount++;
            } else {
                
                const docRef = existing.docs[0].ref;
                batch.update(docRef, {
                    ...hackathon,
                    updatedAt: new Date()
                });
                updatedCount++;
            }
        }

        await batch.commit();

        return { insertedCount, updatedCount };
    } catch (error) {
        console.error('Error batch importing:', error);
        throw error;
    }
};
