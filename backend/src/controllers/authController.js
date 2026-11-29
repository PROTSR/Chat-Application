const express = require('express')


const checkAuth = async (req,res)=>{
    try {
        const user = req.user
        if(!user)return res.status(401).json({message:"unauthorizes"})

        return res.status(200).json(user)

    } catch (error) {
        console.error(error)
        return res.status(500).json({message:"something went wrong"})
    }
}


module.exports={checkAuth}