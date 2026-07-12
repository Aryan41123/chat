import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const generateJwt = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
        expiresIn: "2d",
    });
};

export const signupService = async ({ name, email, password, profilePic, bio }) => {
    if (!name || !email || !password) {
        throw { statusCode: 400, message: "All fields are required" };
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
        throw { statusCode: 400, message: "Email already in use" };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({ name, email, password: hashedPassword, profilePic, bio });
    await user.save();

    const token = generateJwt(user._id);

    return {
        token,
        user: {
            _id: user._id,
            id: user._id,
            name: user.name,
            email: user.email,
            profilePic: user.profilePic,
            bio: user.bio,
        },
    };
};

export const loginService = async ({ email, password }) => {
    if (!email || !password) {
        throw { statusCode: 400, message: "All fields are required" };
    }

    const user = await User.findOne({ email });
    if (!user) {
        throw { statusCode: 404, message: "User not found" };
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
        throw { statusCode: 401, message: "Invalid password" };
    }

    const token = generateJwt(user._id);

    return {
        token,
        user: {
            _id: user._id,
            id: user._id,
            name: user.name,
            email: user.email,
            profilePic: user.profilePic,
            bio: user.bio,
        },
    };
};

export const checkAuthService = async (userId) => {
    const user = await User.findById(userId).select("-password");
    if (!user) {
        throw { statusCode: 404, message: "User not found" };
    }
    return {
        _id: user._id,
        id: user._id,
        name: user.name,
        email: user.email,
        profilePic: user.profilePic,
        bio: user.bio,
    };
};

export const updateProfileService = async (userId, { name, bio }, profilePicUrl) => {
    const updateData = {};

    if (name !== undefined && name !== null) {
        const trimmedName = name.trim();
        if (trimmedName) updateData.name = trimmedName;
    }
    if (bio !== undefined && bio !== null) {
        updateData.bio = bio.trim();
    }
    if (profilePicUrl) {
        updateData.profilePic = profilePicUrl;
    }

    if (Object.keys(updateData).length === 0) {
        throw { statusCode: 400, message: "No valid fields to update" };
    }

    const updatedUser = await User.findByIdAndUpdate(
        userId,
        { $set: updateData },
        { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser) {
        throw { statusCode: 404, message: "User not found" };
    }

    return {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        profilePic: updatedUser.profilePic,
        bio: updatedUser.bio,
    };
};
