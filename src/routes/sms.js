const express = require('express');
const { handleIncomingSMS } = require('../controllers/smsController');

const router = express.Router();

router.post('/incoming', handleIncomingSMS);

module.exports = router;
