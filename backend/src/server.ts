
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool } from "./config/database";
import briefRoutes from "./routes/briefRoutes";
import instrumentRoutes from "./routes/instrumentRoutes";
import watchlistRoutes from "./routes/watchlistRoutes";
import marketRoutes from "./routes/marketRoutes";

dotenv.config();

const app = express();

app.use(
    cors({
        origin: [
            "https://mini-morning-brief-fmuoin2mm-pushpa20.vercel.app",
            "https://mini-morning-brief-opal.vercel.app"
        ],
        methods: ["GET", "POST", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"]
    })
);
app.use(express.json());
app.use("/brief", briefRoutes);
app.use("/instruments", instrumentRoutes);
app.use("/watchlist", watchlistRoutes);
app.use("/market", marketRoutes);


// Basic API health check
app.get("/", (req, res) => {
    res.json({
        message: "Mini Morning Brief API is running!"
    });
});

// Start server and verify database connection
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await pool.query("SELECT NOW()");

        console.log("Database connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Database connection failed:", error);
        process.exit(1);
    }
};

startServer();
