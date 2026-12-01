import mongoose from "mongoose"
import { dbUrl } from "./constant.js"

const connectToDb = async () => {
    if (mongoose.connection.readyState === 1) return

    if (process.env.VERCEL && !process.env.DB_URL) {
        throw new Error("DB_URL environment variable is not set.")
    }

    // Reuse an in-flight connection during cold starts, but reconnect if the socket dropped
    if (mongoose.connection.readyState !== 2 || !globalThis.__mongoosePromise) {
        globalThis.__mongoosePromise = mongoose.connect(dbUrl).then((conn) => {
            console.log("connected to database")
            return conn
        }).catch((error) => {
            globalThis.__mongoosePromise = null
            throw error
        })
    }

    await globalThis.__mongoosePromise
}

export default connectToDb
