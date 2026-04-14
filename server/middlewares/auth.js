import jwt from "jsonwebtoken";
import User from '../models/user.js'

export const protect = async (req, res, next) => {
    const token = req.headers.authorization;

    if (!token) {
        return res.status(401).json({ message: "No token provided" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const userId = decoded.id;

        const user = await User.findById(userId).select('-password')

        if (!user) {
            return res.status(404).json({ success: false, message: 'Not authorized,user not found' });
        }
        req.user = user;

        next();
    } catch (error) {
        console.log(error)
        return res.status(401).json({ message: "Invalid token" });
    }
};