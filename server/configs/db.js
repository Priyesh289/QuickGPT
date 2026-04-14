import mongoose from "mongoose";

const connectDB = async () => {
    try {
        mongoose.connection.on('connected', () => console.log('Database connected'))
        await mongoose.connect(`${process.env.MONGO_URI}/quickgpt`)
    } catch (error) {
        console.log('Database connected', error)
    }
}

export default connectDB;