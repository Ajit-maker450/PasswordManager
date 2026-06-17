const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { MongoClient } = require('mongodb')
require('dotenv').config()

async function test() {
  try {
    console.log('Testing MongoDB connection...')
    const client = new MongoClient(process.env.MONGO_URI)
    await client.connect()
    console.log('Connected to MongoDB')

    const db = client.db(process.env.DB_NAME)
    const collection = db.collection('test')

    console.log('Testing MongoDB insert...')
    const result = await collection.insertOne({ test: 'data', createdAt: new Date() })
    console.log('Insert result:', result)

    console.log('Testing bcrypt...')
    const hash = await bcrypt.hash('test123', 10)
    console.log('Hash created:', hash)

    console.log('Testing bcrypt compare...')
    const match = await bcrypt.compare('test123', hash)
    console.log('Password match:', match)

    console.log('Testing JWT...')
    const token = jwt.sign({ userId: '123', username: 'test' }, process.env.JWT_SECRET)
    console.log('Token created:', token)

    console.log('Testing JWT verify...')
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    console.log('Token decoded:', decoded)

    await client.close()
    console.log('All tests passed!')
  } catch (error) {
    console.error('Test failed:', error)
  }
}

test()