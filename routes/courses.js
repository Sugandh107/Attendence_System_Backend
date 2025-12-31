const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const Course = require('../models/Course');
const Student = require('../models/Student');

// 1️⃣ GET ALL COURSES
router.get('/', async (req, res) => {
  try {
    const courses = await Course.find()
      .populate('students')
      .populate('faculty', 'name');

    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 2️⃣ CREATE COURSE
router.post('/', async (req, res) => {
  try {
    const course = new Course(req.body);
    const savedCourse = await course.save();
    res.status(201).json(savedCourse);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 3️⃣ UPDATE COURSE (🔥 FIXED – NO MORE 404)
router.put('/:id', async (req, res) => {
  const { id } = req.params;

  // ✅ Validate MongoDB ObjectId
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid Course ID' });
  }

  try {
    const updatedCourse = await Course.findByIdAndUpdate(
      id,
      req.body,
      { new: true }
    ).populate('faculty', 'name');

    if (!updatedCourse) {
      return res.status(404).json({ message: 'Course not found' });
    }

    res.json(updatedCourse);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 4️⃣ DELETE COURSE
router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid Course ID' });
  }

  try {
    const deletedCourse = await Course.findByIdAndDelete(id);

    if (!deletedCourse) {
      return res.status(404).json({ message: 'Course not found' });
    }

    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 5️⃣ ENROLL STUDENT IN COURSE
router.post('/:courseId/students/:studentId', async (req, res) => {
  const { courseId, studentId } = req.params;

  if (
    !mongoose.Types.ObjectId.isValid(courseId) ||
    !mongoose.Types.ObjectId.isValid(studentId)
  ) {
    return res.status(400).json({ message: 'Invalid ID' });
  }

  try {
    const course = await Course.findById(courseId);
    const student = await Student.findById(studentId);

    if (!course || !student) {
      return res.status(404).json({ message: 'Course or Student not found' });
    }

    if (!course.students.includes(student._id)) {
      course.students.push(student._id);
      await course.save();
    }

    if (!student.courses.includes(course._id)) {
      student.courses.push(course._id);
      await student.save();
    }

    res.json({ message: 'Student added to course successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;