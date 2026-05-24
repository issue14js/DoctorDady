import dotenv from 'dotenv'
dotenv.config()

const config = {
    MONGO_URI: process.env.MONGO_URI,
    VAPID_PUBLIC_KEY: process.env.VAPID_PUBLIC_KEY,
    VAPID_PRIVATE_KEY: process.env.VAPID_PRIVATE_KEY,
}

export default config