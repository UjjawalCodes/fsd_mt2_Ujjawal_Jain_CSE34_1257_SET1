const { MongoClient } = require('mongodb');

let client;
let db;

async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student_management';

  client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  await client.connect();
  db = client.db();

  await db.collection('students').createIndex({ rollNo: 1 }, { unique: true });

  const counter = await db.collection('counters').findOne({ _id: 'students' });
  if (!counter) {
    const last = await db
      .collection('students')
      .find({ _id: { $type: 'number' } })
      .sort({ _id: -1 })
      .limit(1)
      .toArray();
    const seq = last.length > 0 ? last[0]._id : 0;
    await db.collection('counters').insertOne({ _id: 'students', seq });
  }

  return db;
}

function getDB() {
  if (!db) throw new Error('Database is not connected');
  return db;
}

async function nextStudentId() {
  const counter = await getDB()
    .collection('counters')
    .findOneAndUpdate(
      { _id: 'students' },
      { $inc: { seq: 1 } },
      { upsert: true, returnDocument: 'after' },
    );

  return counter.seq;
}

module.exports = { connectDB, getDB, nextStudentId };
