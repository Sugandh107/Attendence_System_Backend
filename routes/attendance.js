const express = require('express');
const Attendance = require('../models/Attendance');
const router = express.Router();

// Mark attendance
router.post('/', async (req, res) => {
  try {
    const { student, course, date, status } = req.body;
    
    const attendance = await Attendance.findOneAndUpdate(
      { student, course, date: new Date(date) },
      { status },
      { upsert: true, new: true }
    );
    
    res.json(attendance);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get attendance by date and course
router.get('/date/:date/course/:courseId', async (req, res) => {
  try {
    const attendance = await Attendance.find({
      course: req.params.courseId,
      date: new Date(req.params.date)
    }).populate('student');
    
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get attendance statistics
router.get('/stats/:studentId/:courseId', async (req, res) => {
  try {
    const totalAttendance = await Attendance.countDocuments({
      student: req.params.studentId,
      course: req.params.courseId
    });
    
    const presentCount = await Attendance.countDocuments({
      student: req.params.studentId,
      course: req.params.courseId,
      status: 'present'
    });
    
    const percentage = totalAttendance > 0 ? (presentCount / totalAttendance) * 100 : 0;
    
    res.json({
      total: totalAttendance,
      present: presentCount,
      absent: totalAttendance - presentCount,
      percentage: Math.round(percentage * 100) / 100
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/report', async (req, res) => {
  try {
    const { courseId, startDate, endDate } = req.query;
    
    // Find attendance records between dates
    const records = await Attendance.find({
      course: courseId,
      date: {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      }
    }).populate('student', 'name rollNumber');

    // Process data to group by student
    const studentStats = {};
    
    records.forEach(record => {
      const sId = record.student._id.toString();
      if (!studentStats[sId]) {
        studentStats[sId] = {
          student: record.student,
          total: 0,
          present: 0,
          absent: 0
        };
      }
      studentStats[sId].total++;
      if (record.status === 'present') studentStats[sId].present++;
      else studentStats[sId].absent++;
    });

    // Convert object to array
    const reportData = Object.values(studentStats).map(stat => ({
      ...stat,
      percentage: (stat.present / stat.total) * 100
    }));

    res.json(reportData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
