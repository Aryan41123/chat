import jwt from "jsonwebtoken";

const authMiddleware = async (req, res, next) => {
    try {
        const token = req.headers.token;

        if (!token) {
            return res.status(401).json({ success: false, msg: "No token provided" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (!decoded.id) {
            return res.status(403).json({ success: false, msg: "Invalid token" });
        }

        req.user = { _id: decoded.id };
        next();
    } catch (error) {
        return res.status(403).json({ success: false, msg: error.message });
    }
};

export default authMiddleware;
