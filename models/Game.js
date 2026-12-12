const mongoose = require("mongoose");

const gameSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },

    genre: {
        type: String,
        required: true
    },

    platform: {
        type: String,
        required: true
    },

    developer: {
        type: String,
        required: true
    },

    releaseYear: {
        type: Number,
        required: true,
        min: 1950,
        max: new Date().getFullYear()
    },

    progress: {
        status: {
            type: String,
            enum: ["Backlog", "Playing", "Completed", "Dropped"],
            default: "Backlog"
        },

        hoursPlayed: {
            type: Number,
            min: 0,
            default: 0
        },

        estimatedHours: {
            type: Number,
            min: 0,
            default: 0
        }
    },

    review: {
        rating: {
            type: Number,
            min: 0,
            max: 10,
            default: 0
        },

        notes: {
            type: String,
            default: ""
        }
    },

    imageUrl: {
        type: String,
        default: ""
    }

}, { timestamps: true });

module.exports = mongoose.model("Game", gameSchema);