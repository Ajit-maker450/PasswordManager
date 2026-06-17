const express = require('express')
const dotenv = require('dotenv')
const { MongoClient, ObjectId } = require('mongodb');
const bodyparser = require('body-parser')
const cors = require('cors')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const path = require('path')

dotenv.config()


// Connecting to the MongoDB Client
const url = process.env.MONGO_URI;
const client = new MongoClient(url);

// Connect to MongoDB
async function connectDB() {
  try {
    await client.connect();
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('MongoDB connection error:', error);
  }
}

connectDB();

// App & Database
const dbName = process.env.DB_NAME
const app = express()
const port = 3001

// Middleware
app.use(bodyparser.json())
app.use(cors({
  origin: true,
  credentials: true
}))

// Authentication middleware
const authenticate = async (req, res, next) => {
  try {
    const auth = req.headers.authorization;
    if (!auth) return res.status(401).json({ error: 'No token' });
    const token = auth.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Get all the passwords
app.get('/', authenticate, async (req, res) => {
  const db = client.db(dbName);
  const collection = db.collection('passwords');
  const findResult = await collection.find({ user_id: req.user.id }).toArray();
  res.json(findResult)
})

// Save a password
app.post('/', authenticate, async (req, res) => {
  const password = { ...req.body, user_id: req.user.id }
  const db = client.db(dbName);
  const collection = db.collection('passwords');
  const findResult = await collection.insertOne(password);
  res.send({ success: true, result: findResult })
})

// Update a password by id
app.put('/:id', authenticate, async (req, res) => {
  try {
    const id = req.params.id;        // ID of password entry to update from URL param
    const updateData = { ...req.body }; // Extract update fields from request body

    if (!id) {
      return res.status(400).json({ error: 'Invalid id' });
    }

    // Optionally, remove id from updateData in case it's included
    delete updateData.id;

    const db = client.db(dbName);
    const collection = db.collection('passwords');

    // Update document where id matches and belongs to authenticated user
    const updateResult = await collection.updateOne(
      { id, user_id: req.user.id },
      { $set: updateData }
    );

    if (updateResult.matchedCount === 0) {
      return res.status(404).json({ error: 'Password entry not found or unauthorized' });
    }

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }

})

// Delete a password by id
app.delete('/', authenticate, async (req, res) => {
  try {
    const { id } = req.body
    if (!id) {
      return res.status(400).json({ error: 'Invalid id' });
    }
    const db = client.db(dbName);
    const collection = db.collection('passwords');
    const findResult = await collection.deleteOne({ id, user_id: req.user.id });
    if (findResult.deletedCount === 0) {
      return res.status(404).json({ error: 'Password not found' });
    }
    res.send({ success: true, result: findResult })
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
})

// --------------------
// Authentication routes
// --------------------

// Signup
app.post('/auth/signup', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Missing fields' });

    const db = client.db(dbName);
    const users = db.collection('users');

    const existing = await users.findOne({ username });
    if (existing) return res.status(409).json({ error: 'Username exists' });

    const hashed = await bcrypt.hash(password, 10);
    const result = await users.insertOne({ username, password: hashed, createdAt: new Date() });

    const user = { id: result.insertedId.toString(), username };
    const token = jwt.sign(user, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
    res.json({ user, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Login
app.post('/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Missing fields' });

    const db = client.db(dbName);
    const users = db.collection('users');
    const user = await users.findOne({ username });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });

    const payload = { id: user._id.toString(), username: user.username };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
    res.json({ user: payload, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get current user
app.get('/auth/me', async (req, res) => {
  try {
    const auth = req.headers.authorization;
    if (!auth) return res.status(401).json({ error: 'No token' });
    const token = auth.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    res.json({ user: decoded });
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

/**
 * Serve frontend static files and enable Single Page Application (SPA) fallback.
 *
 * This block will serve the built React app when NODE_ENV === 'production'.
 * Adjust `buildPath` if your frontend build output is located elsewhere (for example,
 * if you put the production build in ../client/build, change the path accordingly).
 */
if (process.env.NODE_ENV === 'production') {
  const buildPath = path.join(__dirname, '..', 'build') // change this if your build is in a different folder
  console.log('Serving static files from', buildPath)
  app.use(express.static(buildPath))

  // Return index.html for any GET request that doesn't match an API route, so client-side routing works.
  app.get('*', (req, res) => {
    res.sendFile(path.join(buildPath, 'index.html'))
  })
}

app.listen(port, () => {
  console.log(`Example app listening on  http://localhost:${port}`)
})