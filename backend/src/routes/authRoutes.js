const express = require('express')
const authMiddleware = require('../middleware/auth')
const {checkAuth}=require('../controllers/authController')

const router = express.Router()

router.get('/check',authMiddleware,checkAuth)

module.exports=router