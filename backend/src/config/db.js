import mongoose from "mongoose";

const connectDB = async () => {
    await mongoose.connect(`${process.env.MONGO_URI}/chatApp`);
    mongoose.connection.on("connected", () => {
        console.log("Database connected");
    });
};

export default connectDB;
