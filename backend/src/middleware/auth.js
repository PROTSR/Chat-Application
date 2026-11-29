const express = require('express')
const { getAuth } = require('@clerk/express')
const User = require('../model/user')


const authMiddleware = async (req, res, next) => {
    try {
        const { userId } = getAuth(req)
        if (!userId) return res.status(401).json({ message: 'user in unauthorized' })
            console.log(userId)
        const user = await User.findOne({clerkId: userId} )
        if (!user) return res.status(404).json({ message: 'user not found' })
        
        req.user=user
        next()


    } catch (e) {
        console.error(e)
        res.status(500).json({message:`something went wrong ${e}`,})
    }
}

module.exports = authMiddleware