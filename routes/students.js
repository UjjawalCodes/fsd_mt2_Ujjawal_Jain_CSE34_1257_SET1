const express = require('express');
const { getDB, nextStudentId } = require('../db');

const router = express.Router();

const students = () => getDB().collection('students');

function clean(student) {
  return {
    id: student._id,
    name: student.name,
    rollNo: student.rollNo,
    course: student.course,
    marks: student.marks,
  };
}

router.get('/', async (req, res) => {
  const list = await students().find().sort({ rollNo: 1 }).toArray();
  res.status(200).json(list.map(clean));
});

router.get('/:id', async (req, res) => {
  const student = await students().findOne({ _id: Number(req.params.id) });
  if (!student) {
    return res.status(404).json({ message: 'Student not found' });
  }
  res.status(200).json(clean(student));
});

router.post('/', async (req, res) => {
  const { name, rollNo, course, marks } = req.body;

  const student = {
    _id: await nextStudentId(),
    name,
    rollNo,
    course,
    marks: Number(marks),
  };

  await students().insertOne(student);
  res.status(201).json(clean(student));
});

router.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { name, rollNo, course, marks } = req.body;

  const updated = { name, rollNo, course, marks: Number(marks) };
  await students().updateOne({ _id: id }, { $set: updated });

  res.status(200).json({ id, ...updated });
});

router.delete('/:id', async (req, res) => {
  await students().deleteOne({ _id: Number(req.params.id) });
  res.status(204).end();
});

module.exports = router;
