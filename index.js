require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");

const userRoutes = require("./routes/userRoute.js");

const app = express();

// Middleware
app.use(express.json());

// Routes
app.use("/api", userRoutes);

// DB Connection + Server Start
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected");

        app.listen(process.env.PORT, () => {
            console.log(`Server running on port ${process.env.PORT}`);
        });
    })
    .catch(err => {
        console.error("DB connection failed:", err);
    });