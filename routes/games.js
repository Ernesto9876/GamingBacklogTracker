const express = require("express");
const Game = require("../models/Game");

const router = express.Router();

// GET - Display all games
router.get("/", async (req, res) => {
    try {
        const games = await Game.find();
        res.json(games);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET - Display one game
router.get("/:id", async (req, res) => {
    try {
        const game = await Game.findById(req.params.id);

        if (!game) {
            return res.status(404).json({ message: "Game not found" });
        }

        res.json(game);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// POST - Add a game
router.post("/", async (req, res) => {
    try {
        const game = new Game(req.body);
        const savedGame = await game.save();

        res.status(201).json(savedGame);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// PUT - Update a game
router.put("/:id", async (req, res) => {
    try {
        const game = await Game.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!game) {
            return res.status(404).json({ message: "Game not found" });
        }

        res.json(game);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE - Delete a game
router.delete("/:id", async (req, res) => {
    try {
        const game = await Game.findByIdAndDelete(req.params.id);

        if (!game) {
            return res.status(404).json({ message: "Game not found" });
        }

        res.json({ message: "Game deleted successfully" });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;