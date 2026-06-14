const express = require('express');
const {
  createAssignment,
  updateAssignmentStatus,
  getAssignments,
} = require('../controllers/assignmentController');
const auth = require('../middleware/auth');
const rbac = require('../middleware/rbac');

const router = express.Router();

router.post('/', auth, rbac(['ADMIN', 'TEHSIL_OFFICER']), createAssignment);
router.patch('/:id/status', auth, updateAssignmentStatus);
router.get('/', auth, getAssignments);

module.exports = router;
