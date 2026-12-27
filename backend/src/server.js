// require('dotenv').config
require("dotenv").config({
    path: require("path").join(__dirname, "../.env")
});
const express = require('express')
const connectDB = require('./config/db')
const job = require('./config/cron')
const fs = require('fs')
const path = require('path')
const { clerkMiddleware } = require("@clerk/express")
const cors = require('cors');
const clerkWebhook = require('./webhook/clerkWebhook')
const authRoutes = require('./routes/authRoutes')
const messageRoutes = require('./routes/messageRoutes')
const { io, app, server, allowedorigins } = require("./config/socket");



app.use('/webhook/clerk', express.raw({ type: "application/json" }), clerkWebhook)

app.use(express.json())
app.use(cors({ origin: allowedorigins, credentials: true }))
app.use(clerkMiddleware())

app.get("/health", (req, res) => {
    res.status(200).json({ ok: true });
});
app.use('/auth', authRoutes)
app.use('/messages', messageRoutes)


const publicDir = path.join(process.cwd(), 'public')
if (fs.existsSync(publicDir)) {
    app.use(express.static(publicDir))
    app.get("/{*any}", (req, res, next) => {
        res.sendFile(path.join(publicDir, 'index.html'), (err) => {
            if (err) {
                next(err)
            }
        })
    })
}

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

        if (process.env.NODE_ENV === "production") {
            job.start();
        }
    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();

