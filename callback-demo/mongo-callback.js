const {MongoClient}=require('mongodb');
const url = 'mongodb://127.0.0.1:27017/callback_demo';
MongoClient.connect(url, function (err, client) {
  if (err) throw err;
  const db = client.db();
  const students = db.collection('students');
  const student = {
    name: 'Aarav Sharma',
    rollNo: 'CS101',
    course: 'BCA',
    marks: 85
  };
  students.insertOne(student, function (err, result) {
    if (err) throw err;
    console.log('Student inserted, id =', result.insertedId);
    students.find().toArray(function (err, data) {
      if (err) throw err;
      console.log('All students:');
      console.log(data);
      client.close();
    });
  });
});
