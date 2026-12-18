
import express from "express";

const app = express();
const PORT = 4500;

// Middleware to log every request
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

// Middleware to read JSON data
app.use(express.json());

// Initial room data
let rooms = [
    {
        id: 1,
        name: "Cozy Standard",
        type: "Standard",
        view: "City View",
        pricePerNight: 2500,
        roomsLeft: 6
    },
    {
        id: 2,
        name: "Royal Deluxe",
        type: "Deluxe",
        view: "Sea View",
        pricePerNight: 4500,
        roomsLeft: 0
    },
    {
        id: 3,
        name: "Garden Standard",
        type: "Standard",
        view: "Garden View",
        pricePerNight: 2800,
        roomsLeft: 4
    }
];

// Q1. HTML Responses

// Welcome page
app.get("/", (req, res) => {
    res.status(200).send(`
        <h1>Welcome to Grand Hotel</h1>
        <p>Welcome to our Hotel Room Booking Application.</p>
    `);
});

// Hotel facilities
app.get("/facilities", (req, res) => {
    res.status(200).send(`
        <h1>Grand Hotel Facilities</h1>
        <p>Check-in Time: 12:00 PM</p>
        <p>Check-out Time: 11:00 AM</p>
        <h3>Facilities Available:</h3>
        <ul>
            <li>Free Wi-Fi</li>
            <li>Swimming Pool</li>
            <li>Restaurant</li>
            <li>Room Service</li>
        </ul>
    `);
});

// Q2. JSON Responses

// Get all rooms
app.get("/rooms", (req, res) => {
    res.status(200).json(rooms);
});

// Get available rooms
// This route must come before /rooms/:id
app.get("/rooms/available", (req, res) => {
    const availableRooms = rooms.filter(
        room => room.roomsLeft > 0
    );

    res.status(200).json(availableRooms);
});

// Get room by ID
app.get("/rooms/:id", (req, res) => {
    const id = Number(req.params.id);

    const room = rooms.find(room => room.id === id);

    if (!room) {
        return res.status(404).json({
            message: "Room not found"
        });
    }

    res.status(200).json(room);
});

// Q3. Add a new room
app.post("/rooms", (req, res) => {
    const {
        id,
        name,
        type,
        view,
        pricePerNight,
        roomsLeft
    } = req.body;

    // Check required fields
    if (
        id === undefined ||
        name === undefined ||
        type === undefined ||
        view === undefined ||
        pricePerNight === undefined ||
        roomsLeft === undefined
    ) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    // Validate price
    if (
        typeof pricePerNight !== "number" ||
        !Number.isFinite(pricePerNight) ||
        pricePerNight <= 0
    ) {
        return res.status(400).json({
            message: "Price must be a positive number"
        });
    }

    // Check duplicate ID
    if (rooms.some(room => room.id === id)) {
        return res.status(409).json({
            message: "Room ID already exists"
        });
    }

    const newRoom = {
        id,
        name,
        type,
        view,
        pricePerNight,
        roomsLeft
    };

    rooms.push(newRoom);

    res.status(201).json({
        message: "Room added successfully",
        room: newRoom
    });
});

// Update an existing room
app.put("/rooms/:id", (req, res) => {
    const id = Number(req.params.id);

    const room = rooms.find(room => room.id === id);

    if (!room) {
        return res.status(404).json({
            message: "Room not found"
        });
    }

    const {
        id: ignoredId,
        ...updates
    } = req.body;

    if (
        updates.pricePerNight !== undefined &&
        (
            typeof updates.pricePerNight !== "number" ||
            !Number.isFinite(updates.pricePerNight) ||
            updates.pricePerNight <= 0
        )
    ) {
        return res.status(400).json({
            message: "Price must be a positive number"
        });
    }

    Object.assign(room, updates);

    res.status(200).json({
        message: "Room updated successfully",
        room: room
    });
});

// Delete a room
app.delete("/rooms/:id", (req, res) => {
    const id = Number(req.params.id);

    const index = rooms.findIndex(
        room => room.id === id
    );

    if (index === -1) {
        return res.status(404).json({
            message: "Room not found"
        });
    }

    rooms.splice(index, 1);

    res.status(200).json({
        message: "Room deleted successfully"
    });
});

// Q4. Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            message: "Invalid JSON format"
        });
    }

    console.error(err);

    res.status(500).json({
        message: "Internal Server Error"
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(
        `Express Server running at http://localhost:${PORT}`
    );
});
