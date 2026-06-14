const express = require('express');
const {
  createResource,
  getResources,
  updateResource,
  deleteResource,
} = require('../controllers/resourceController');
const auth = require('../middleware/auth');
const rbac = require('../middleware/rbac');

const router = express.Router();

router.post('/', auth, rbac(['ADMIN', 'TEHSIL_OFFICER']), createResource);
router.get('/', auth, getResources);
router.patch('/:id', auth, rbac(['ADMIN', 'TEHSIL_OFFICER']), updateResource);
router.delete('/:id', auth, rbac(['ADMIN']), deleteResource);

module.exports = router;
