import cloudinary from "../config/cloudinary.js";
import {
    signupService,
    loginService,
    checkAuthService,
    updateProfileService,
} from "../services/auth.service.js";

export const signup = async (req, res) => {
    try {
        const result = await signupService(req.body);
        res.status(201).json({ success: true, message: "User registered successfully", ...result });
    } catch (err) {
        res.status(err.statusCode || 500).json({ success: false, error: err.message || "Server error" });
    }
};

export const login = async (req, res) => {
    try {
        const result = await loginService(req.body);
        res.json({ success: true, message: "Login successful", ...result });
    } catch (err) {
        res.status(err.statusCode || 500).json({ success: false, error: err.message || "Server error" });
    }
};

export const checkAuth = async (req, res) => {
    try {
        const user = await checkAuthService(req.user._id);
        res.json({ success: true, user });
    } catch (err) {
        res.status(err.statusCode || 500).json({ success: false, error: err.message || "Server error" });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const userId = req.user._id;
        const { name, bio } = req.body;
        let profilePicUrl = null;

        if (!name && bio === undefined && !req.file) {
            return res.status(400).json({
                success: false,
                error: "At least one field (name, bio, or profile picture) must be provided",
            });
        }

        if (req.file) {
            const isCloudinaryConfigured =
                process.env.CLOUDINARY_CLOUD_NAME &&
                process.env.CLOUDINARY_API_KEY &&
                process.env.CLOUDINARY_API_SECRET;

            if (isCloudinaryConfigured) {
                const streamUpload = (buffer) =>
                    new Promise((resolve, reject) => {
                        const stream = cloudinary.uploader.upload_stream(
                            { folder: "profile_pictures" },
                            (error, result) => {
                                if (error) return reject(error);
                                resolve(result);
                            }
                        );
                        stream.end(buffer);
                    });

                const result = await streamUpload(req.file.buffer);
                profilePicUrl = result.secure_url;
            } else {
                const base64 = req.file.buffer.toString("base64");
                profilePicUrl = `data:${req.file.mimetype};base64,${base64}`;
            }
        }

        const user = await updateProfileService(userId, { name, bio }, profilePicUrl);
        res.status(200).json({ success: true, message: "Profile updated successfully", user });
    } catch (err) {
        res.status(err.statusCode || 500).json({ success: false, error: err.message || "Server error" });
    }
};
