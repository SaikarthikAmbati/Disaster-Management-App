const express = require('express');
const { createMessage, getMessages } = require('../controllers/messageController');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, createMessage);
router.get('/', auth, getMessages);

module.exports = router;
