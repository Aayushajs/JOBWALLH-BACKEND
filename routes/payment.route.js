import express from 'express';
import {createOrder, verifyPayment} from '../controllers/payment.controller.js';
import isAuthenticated from '../middlewares/isAuthenticated.js';

const router = express.Router();

// Test Razorpay credentials
router.get("/test-razorpay", isAuthenticated, async (req, res) => {
    try {
        const { razorpay } = await import('../utils/razorpay.js');
        // Try to fetch all orders (this will test if credentials are valid)
        const orders = await razorpay.orders.all({ count: 1 });
        return res.json({ 
            success: true, 
            message: "Razorpay credentials are working",
            keyId: process.env.RAZORPAY_KEY_ID 
        });
    } catch (error) {
        console.error("Razorpay test error:", error);
        return res.status(500).json({ 
            success: false, 
            message: "Razorpay credentials error",
            error: error.message 
        });
    }
});

// POST /api/payment/create-order
router.post("/create-order", isAuthenticated, createOrder);

// POST /api/payment/verify
router.post("/verify", isAuthenticated, verifyPayment);

export default router;