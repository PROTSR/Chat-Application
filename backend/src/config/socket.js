const express = require('express')
const http = require('http')
const { Server } = require('socket.io')

const app = express()

const server = http.createServer(app)

const allowesOrigin = process.env.NODE_ENV === 'production' ? process.env.FRONTEND_URL : "http://localhost:5173"

const allowedorigins = allowesOrigin ? [allowesOrigin] : []

const io = new Server(server, { cors: { origin: allowedorigins } })

const onlineSocketUsers = {}

function getReceiverSocketId(userId) {
    return onlineSocketUsers[userId]
}

io.on("connection", (socket) => {
    const userId = socket.handshake.query.userId

    if (userId) onlineSocketUsers[userId] = socket.id

    io.emit('getOnlineUsers', Object.keys(onlineSocketUsers))

    socket.on("disconnect", () => {
        if (userId) delete onlineSocketUsers[userId]
        io.emit('getOnlineUsers', Object.keys(onlineSocketUsers))
    })
})

module.exports = { app, io, server, getReceiverSocketId, allowedorigins }