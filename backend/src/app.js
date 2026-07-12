import express from "express";
import cors from "cors";
import morgan from "morgan";

import authRouter from "./routes/auth.routes.js";
import messageRouter from "./routes/message.routes.js";
import errorMiddleware from "./middleware/error.middleware.js";

const app = express();

app.use(express.json({ limit: "4mb" }));
app.use(express.urlencoded({ extended: true, limit: "4mb" }));

app.use(
    cors({
        origin: "*",
        methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization", "token"],
        credentials: true,
    })
);

app.use(morgan("dev"));

app.use("/api/auth", authRouter);
app.use("/api/message", messageRouter);

app.get("/", (req, res) => {
    res.send("Server is live ✅");
});

app.use(errorMiddleware);

export default app;
