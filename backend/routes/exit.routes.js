import express from "express"
import Exit from "../models/exit.model.js"
import User from "../models/user.model.js"
import axios from 'axios'
import { getWeatherByCoords } from "../helpers/weather.helper.js"
import { Location, validateData } from "../validation/validation.js"


const router = express.Router()

router.get("/", async (req, res) => {
    const { location } = req.query;
    try {
        const query = location
            ? { name: { $regex: location.replace(/[.*+?^=!:${}()|\[\]\/\\]/g, "\\$&").replace(/s$/, "('s)?"), $options: "i" } }
            : {};
        const results = await Exit.find(query).limit(5);
        
        res.json({
            results,
            message: results.length === 0 ? "No Matches Found" : "Success"
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});


router.post("/", validateData(Location), async (req, res) => {
    // Check if user is authenticated
    if (!req.body.userId) {
        return res.status(401).json({ error: "Authentication required to submit locations" });
    }

    // Check if user is approved to submit
    try {
        const user = await User.findById(req.body.userId);
        if (!user) {
            return res.status(401).json({ error: "User not found" });
        }
        if (user.status === 'pending') {
            return res.status(403).json({ error: "Your account is pending admin approval. You cannot submit locations yet." });
        }
        if (user.status !== 'user' && user.status !== 'admin') {
            return res.status(403).json({ error: "Your account does not have permission to submit locations" });
        }
    } catch (err) {
        return res.status(500).json({ error: "Error checking user status" });
    }

    // Block test account from submitting
    if (req.body.username === 'test') {
        return res.status(403).json({ error: "Test accounts cannot submit new locations" });
    }

    console.log("Received data:", req.body);
    const { id, slug, telephone, website, city, country, lat, lon, name, email, zip, state, source, userId } = req.body;
    const location = new Exit({ id, slug, telephone, website, city, country, lat, lon, name, email, zip, state, source, userId });
    
    try {
        const savedLocation = await location.save();
        res.status(201).json(savedLocation);
    } catch (err) {
        console.error("Error saving location:", err);
        res.status(400).json({ message: err.message });
    }
});

// DELETE /api/exits/:id
router.delete("/:id", async (req, res) => {
    try {
        const location = await Exit.findByIdAndDelete(req.params.id)
        if (!location) {
            return res.status(404).json({ error: "Location not found" })
        }
        res.json({ message: "Location deleted successfully" })
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
})

// Get exit + weather combined
router.get('/weather', async (req, res) => {
    const { query } = req.query

    try {
        // First try exact case-insensitive match
        const exit = await Exit.findOne({
            name: { $regex: `^${query.replace(/[.*+?^=!:${}()|\[\]\/\\]/g, "\\$&")}$`, $options: 'i'}
        })

        if(!exit) {
            return res.status(404).json({ error: "Exit not found" })
        }

        const weatherData = await getWeatherByCoords(exit.lat, exit.lon)

        res.json({
            exitName: exit.name,
            city: exit.city,
            state: exit.state,
            lat: exit.lat, 
            lon: exit.lon,
            ...weatherData
        })
    } catch (error) {
        console.error("Exit weather error:", error.message)
        res.status(500).json({ error: "Failed to fetch exit weather =" })
    }
})

export default router
