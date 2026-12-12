const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const gameRoutes = require("./routes/games");

const app = express();
const PORT = process.env.PORT || 3000;

const basicAuth = require("express-basic-auth");

app.use(express.json());
app.use(basicAuth({
    users: {
        [process.env.APP_USER]: process.env.APP_PASSWORD
    },
    challenge: true
}));
app.use(express.static("public"));

app.use("/api/games", gameRoutes);

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("Connected to MongoDB");

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection error:", error);
    });