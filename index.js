import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import connectDB from "./utils/db.js";
import userRoute from "./routes/user.route.js";
import companyRoute from "./routes/company.route.js";
import jobRoute from "./routes/job.route.js";
import applicationRoute from "./routes/application.route.js";
import bannerRoute from "./routes/bannerRoutes.js"; 
import courseRoutes from './routes/courseRoutes.js';
import paymentRoutes from './routes/payment.route.js'
import { config } from "dotenv";
config({ path: "./config/config.env" });

const app = express();
const httpServer = createServer(app);

// Socket.IO setup with CORS
const io = new Server(httpServer, {
    cors: {
        origin: (origin, callback) => {
            callback(null, true); // Allow all origins
        },
        methods: ["GET", "POST"],
        credentials: true
    }
});

// Socket.IO connection handler
io.on('connection', (socket) => {
    console.log('🔌 User connected:', socket.id);

    // Join user-specific room for personal notifications
    socket.on('join', (userId) => {
        if (userId) {
            socket.join(`user_${userId}`);
            console.log(`User ${userId} joined their room`);
        }
    });

    // Join general jobs room for all students
    socket.on('joinJobsRoom', () => {
        socket.join('jobs_room');
        console.log('User joined jobs room:', socket.id);
    });

    socket.on('disconnect', () => {
        console.log(' User disconnected:', socket.id);
    });
});

// Make io accessible to routes
app.set('io', io);

export { io };

// middleware
app.use(express.json());
app.use(express.urlencoded({extended:true})); 
app.use(cookieParser());
const corsOptions = {
    origin: (origin, callback) => {
        callback(null, true); // Allows all origins dynamically
    },
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    allowedHeaders: "Origin, X-Requested-With, Content-Type, Accept, Authorization",
    credentials: true, // Allow cookies & authentication headers
    preflightContinue: false,
    optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));


const PORT = process.env.PORT || 3000;


// api's
app.use("/api/v1/user", userRoute);
app.use("/api/v1/company", companyRoute);
app.use("/api/v1/job", jobRoute);
app.use('/api/v1/courses', courseRoutes);
app.use("/api/v1/application", applicationRoute);
app.use("/api/v1/banner",bannerRoute)
app.use("/api/v1/payment",paymentRoutes);

httpServer.listen(PORT,()=>{
    connectDB();
    console.log(`Server running at port http://localhost:${PORT}`);
    console.log(`🔌 Socket.IO ready for real-time connections`);
})
