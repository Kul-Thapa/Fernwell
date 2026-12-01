// make express application
// attach port to it

import express, { json } from "express"
import cors from "cors"
import { port, clientUrl } from "./src/constant.js"
import connectToDb from "./src/connectToDb.js"
import authRoute from "./src/routes/authRoute.js"
import plantRoute from "./src/routes/plantRoute.js"
import userRoute from "./src/routes/userRoute.js"
import orderRoute from "./src/routes/orderRoute.js"

let app = express()

const normalizeOrigin = (url) => url.trim().replace(/\/+$/, "")
const allowedOrigins = clientUrl.split(",").map(normalizeOrigin).filter(Boolean)

app.use(cors((req, callback) => {
    const origin = req.headers.origin
    const reqHost = String(req.headers["x-forwarded-host"] || req.headers.host || "").split(",")[0].trim()
    let isSameOrigin = false
    if (origin && reqHost) {
        try {
            isSameOrigin = new URL(origin).host === reqHost
        } catch {
            isSameOrigin = false
        }
    }

    if (!origin || isSameOrigin || allowedOrigins.includes("*") || allowedOrigins.includes(normalizeOrigin(origin))) {
        return callback(null, { origin: true })
    }
    return callback(Object.assign(new Error("Not allowed by CORS."), { status: 403 }))
})) //only the frontend (or same-origin requests) is allowed to call the api from a browser
app.use(json()) //this step makes the backend capable of understanding json language

// Strip /api prefix when mounted in a single-project Vercel deployment or behind a /api proxy
app.use((req, res, next) => {
    if (req.url === "/api" || req.url.startsWith("/api/") || req.url.startsWith("/api?")) {
        req.url = req.url.slice(4) || "/"
    }
    next()
})

app.get("/", (req, res) => {
    res.json({ success: true, message: "Fernwell api is running" })
})

const ensureDb = async (req, res, next) => {
    await connectToDb()
    next()
}

app.use("/auth", ensureDb, authRoute)
app.use("/plant", ensureDb, plantRoute)
app.use("/user", ensureDb, userRoute)
app.use("/order", ensureDb, orderRoute)

// unknown url
app.use((req, res) => {
    res.status(404).json({ success: false, message: "Route not found." })
})

// every error thrown in a route ends up here (express 5 forwards async errors automatically)
app.use((error, req, res, next) => {
    let status = error.status || 500
    let message = error.message

    if (error.name === "ValidationError") status = 400
    if (error.name === "CastError") {
        status = 400
        message = "Invalid id."
    }
    if (error.code === 11000) {
        status = 400
        message = `${Object.keys(error.keyValue || {})[0] || "value"} already exists.`
    }

    if (status === 500) {
        console.error(error)
        message = "Something went wrong on the server."
    }

    res.status(status).json({ success: false, message: message })
})

if (!process.env.VERCEL) {
    await connectToDb()
    app.listen(port, () => {
        console.log(`Fernwell api is listening at port ${port}`)
    })
}

export default app
