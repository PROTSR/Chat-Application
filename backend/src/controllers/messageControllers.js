const express = require('express')
const mongoose = require('mongoose')
const Message = require('../model/message')
const User = require('../model/user')
const { hasImagekitconfig, uploadChatMedia } = require("../config/imagekit")
const { io, getReceiverSocketId } = require('../config/socket')

const sideProfile = async (req, res) => {
    try {
        const { _id } = req.user

        const filterProfile = await User.find({ _id: { $ne: _id } }).select('-clerkId')

        res.status(200).json(filterProfile)

    } catch (error) {
        console.error("error getting other users profile", error)
        res.status(500).json({ message: "something went wrong" })
    }
}

const profilWithConversation = async (req, res) => {
    try {
        const _id = new mongoose.Types.ObjectId(req.user._id);

        const data = await Message.aggregate([
            {
                $match: {
                    $or: [{ "senderId": _id }, { "receiverId": _id }]
                }
            },
            {
                $group: {
                    _id: {
                        $cond: [
                            { $eq: ["senderId", _id] },
                            "$receiverId",
                            "$senderId"
                        ]
                    },
                    lastmessageAt: { $max: '$createdAt' }
                }
            },
            {
                $sort:{"$lastmessageAt":-1}
            },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: "_id",
                    as: 'user'
                }
            },
            {
                $unwind:"$user"
            },
            {
                $replaceRoot: {
                    $newRoot: {
                       $mergeObjects:['$user',{lastmessageAt:'$lastmessageAt'}]
                    }
                }
            },
            {
                $project: {
                    clerkId: 0
                }
            }
        ])

        res.status(200).json(data)

    } catch (error) {
        console.error("error getting profiles with conversation", error)
        res.status(500).json({ message: "something went wrong" })
    }
}


const getMessage = async (req, res) => {
    try {
        const { id: receiver } = req.params
        const loggedId = req.user._id

        const chatMessages = await Message.find({
            $or: [
                { senderId: loggedId, receiverId: receiver },
                { senderId: receiver, receiverId: loggedId }
            ]
        })

        res.status(200).json(chatMessages)

    } catch (error) {
        console.error("error getting chat messages", error.message)
        res.status(500).json({ message: "somethong went wrong" })
    }
}

const sendMessages = async (req, res) => {
    try {
        const { id: receiver } = req.params
        const { text } = req.body
        const loggedId = req.user._id

        let imageUrl
        let videoUrl

        if (req.file) {
            if (!hasImagekitconfig()) {
                return res.status(500).json({ message: "upload media is not configured" })
            }
            const url = await uploadChatMedia(req.file)
            if (req.file.mimetpe.startsWith('image/')) return imageUrl = url
            else videoUrl = url
        }

        const newMessage = await new Message({
            senderId: loggedId,
            receiverId: receiver,
            text,
            image: imageUrl,
            video: videoUrl
        })

        await newMessage.save()


        const receiverSocketId = getReceiverSocketId(receiver)

        if (receiverSocketId) {
            io.to(receiverSocketId).emit('newMessage', newMessage)
        }

        res.status(201).json(newMessage)

    } catch (error) {
        console.error("error sending messages", error.message)
        res.status(500).json({ message: "somethong went wrong" })
    }
}


module.exports = { sideProfile, profilWithConversation, getMessage, sendMessages }