import 'dotenv/config';
import express from 'express'
import { connectDB } from './config/db.js';
import authRoutes from "./routes/authRoutes.js"
import cors from "cors";
import doctorRoutes from "./routes/doctorRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";


//create and configure an express application
const app = express();
const PORT = process.env.RUNNINGPORT || 7000;

app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173'
}));

app.use(express.json()); 

//this route handles all authentication and authorization
app.use("/api/auth", authRoutes);

//this route handles all doctors endpionts
app.use("/api/doctors", doctorRoutes);

//this route will handle all appointments endpoints
app.use("/api/appointments", appointmentRoutes);

//this route will handle all admin endpoints
app.use("/api/admin", adminRoutes);

//this route will handle all payment endpoints
app.use("/api/payments", paymentRoutes);

//test home route
app.get("/", (req, res) => res.json("Helllooo"));
app.get("/about", (req, res) => res.json("This is about endpoint."));
app.get("/services", (req, res) => {
    res.send("<h1> Hello API Endpoint</h1> <p> Welcome to the server side. </p>")
});
app.get("/users", (req, res) => res.json("Users loading..."));

app.use((error, req, res, next) => {
    if (error?.code === 11000) {
        return res.status(409).json({ message: 'An account with this email already exists' });
    }
    if (error?.name === 'ValidationError') {
        return res.status(400).json({ message: error.message });
    }
    const status = error?.status || 500;
    res.status(status).json({ message: status === 500 ? 'Internal server error' : error.message });
});

//connect to the MONGODB Database
await connectDB(process.env.MONGODB_URI);

//
app.listen(PORT, () => {
    console.log(`SERVER is running on http://localhost:${PORT}`)
})