const express = require('express');
const {
  createIncident,
  createPublicIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  deleteIncident,
} = require('../controllers/incidentController');
const auth = require('../middleware/auth');
const rbac = require('../middleware/rbac');

const router = express.Router();

router.post('/public', createPublicIncident);
router.post('/', auth, createIncident);
router.get('/', auth, getIncidents);
router.get('/:id', auth, getIncidentById);
router.patch('/:id', auth, rbac(['ADMIN', 'TEHSIL_OFFICER']), updateIncident);
router.delete('/:id', auth, rbac(['ADMIN']), deleteIncident);

module.exports = router;
