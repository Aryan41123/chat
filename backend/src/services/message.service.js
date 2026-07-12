import Message from "../models/Message.js";
import User from "../models/User.js";
import cloudinary from "../config/cloudinary.js";

export const getUsersForSidebarService = async (loggedInUserId) => {
    const users = await User.find({ _id: { $ne: loggedInUserId } })
        .select("-password")
        .sort({ name: 1 })
        .lean();

    const unseenMessage = {};
    const usersWithLastMsg = await Promise.all(
        users.map(async (user) => {
            const unseenCount = await Message.countDocuments({
                senderId: user._id,
                receiverId: loggedInUserId,
                seen: false,
            });
            if (unseenCount > 0) {
                unseenMessage[user._id] = unseenCount;
            }

            const lastMsg = await Message.findOne({
                $or: [
                    { senderId: loggedInUserId, receiverId: user._id },
                    { senderId: user._id, receiverId: loggedInUserId },
                ],
            })
                .sort({ createdAt: -1 })
                .lean();

            return {
                ...user,
                lastMessage: lastMsg || null,
            };
        })
    );

    usersWithLastMsg.sort((a, b) => {
        const timeA = a.lastMessage?.createdAt ? new Date(a.lastMessage.createdAt).getTime() : 0;
        const timeB = b.lastMessage?.createdAt ? new Date(b.lastMessage.createdAt).getTime() : 0;
        return timeB - timeA || a.name.localeCompare(b.name);
    });

    return { users: usersWithLastMsg, unseenMessage };
};

export const getMessagesService = async (myId, selectedUser) => {
    const messages = await Message.find({
        $or: [
            { senderId: myId, receiverId: selectedUser },
            { senderId: selectedUser, receiverId: myId },
        ],
    })
        .populate("senderId", "name fullName email profilePic")
        .sort({ createdAt: 1 });

    await Message.updateMany(
        { senderId: selectedUser, receiverId: myId, seen: false },
        { $set: { seen: true } }
    );

    return messages;
};

export const markMessageAsSeenService = async (messageId) => {
    const msg = await Message.findByIdAndUpdate(messageId, { seen: true }, { new: true });
    return msg;
};

export const sendMessageService = async (senderId, receiverId, text, file) => {
    if (!text?.trim() && !file) {
        throw { statusCode: 400, message: "Message must contain text or image" };
    }

    let imageUrl;

    if (file) {
        const isCloudinaryConfigured =
            process.env.CLOUDINARY_CLOUD_NAME &&
            process.env.CLOUDINARY_API_KEY &&
            process.env.CLOUDINARY_API_SECRET;

        if (!isCloudinaryConfigured) {
            throw {
                statusCode: 400,
                message: "Image upload is not configured. Please configure Cloudinary.",
            };
        }

        const streamUpload = (buffer) => {
            return new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    { folder: "chat_images" },
                    (error, result) => {
                        if (error) return reject(error);
                        resolve(result);
                    }
                );
                stream.end(buffer);
            });
        };

        const result = await streamUpload(file.buffer);
        imageUrl = result.secure_url;
    }

    const newMessage = await Message.create({
        senderId,
        receiverId,
        text: text?.trim() || "",
        image: imageUrl || "",
    });

    const populatedMessage = await Message.findById(newMessage._id)
        .populate("senderId", "name fullName email profilePic")
        .lean();

    return populatedMessage;
};
