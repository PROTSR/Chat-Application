const express = require('express')
const authMiddleware = require('../middleware/auth')
const upload = require('../middleware/upload')
const { sideProfile, profilWithConversation, getMessage, sendMessages } = require('../controllers/messageControllers')

const router = express.Router()

router.get('/profile', authMiddleware, sideProfile)
router.get('/conversation', authMiddleware, profilWithConversation)
router.get('/:id', authMiddleware, getMessage)
router.post('/:id', authMiddleware, upload.single('media'), sendMessages)


module.exports = router