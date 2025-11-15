import crypto from "crypto";
import {razorpay} from "../utils/razorpay.js";
import Payment from "../models/payment.model.js";
import { User } from "../models/user.model.js";

// Create Razorpay Order
export const createOrder = async (req, res) => {
    try {
        const { amount, purchaseType } = req.body;
        const userId = req.id;

        console.log("Creating order for user:", userId, "Amount:", amount, "Type:", purchaseType);

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User authentication required"
            });
        }

        if (!amount || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid amount"
            });
        }

        console.log("Razorpay Key ID:", process.env.RAZORPAY_KEY_ID);
        console.log("Creating Razorpay order with amount:", amount * 100);

        const order = await razorpay.orders.create({
            amount: amount * 100,
            currency: "INR",
            receipt: `receipt_${Date.now()}`,
        });

        console.log("Razorpay order created successfully:", order.id);

        await Payment.create({
            user: userId,
            razorpayOrderId: order.id,
            amount,
            planName: req.body.planName || null,
            status: "created",
            purchaseType: purchaseType || 'other'
        });

        return res.json({
            success: true,
            order,
        });
    } catch (err) {
        console.error("Order creation error:", err);
        console.error("Error details:", err.error);
        return res.status(500).json({ 
            success: false, 
            message: "Order creation failed",
            error: err.message 
        });
    }
};

// Verify Payment Signature
export const verifyPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
            req.body;
        const userId = req.id; // from authentication middleware

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User authentication required"
            });
        }

        // Find the payment record and verify it belongs to the logged-in user
        const payment = await Payment.findOne({ 
            razorpayOrderId: razorpay_order_id,
            user: userId 
        });

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment not found or unauthorized"
            });
        }

        const sign = `${razorpay_order_id}|${razorpay_payment_id}`;
        const expectedSign = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(sign)
            .digest("hex");

        const isValid = expectedSign === razorpay_signature;

        if (isValid) {
            const updatedPayment = await Payment.findOneAndUpdate(
                { razorpayOrderId: razorpay_order_id, user: userId },
                {
                    status: "success",
                    razorpayPaymentId: razorpay_payment_id,
                    signature: razorpay_signature,
                },
                { new: true }
            );

            // If payment was for premium membership, activate it
            if (updatedPayment && updatedPayment.purchaseType === 'premium_membership') {
                const premiumDurationDays = 30; // 30 days premium access
                const expiryDate = new Date();
                expiryDate.setDate(expiryDate.getDate() + premiumDurationDays);

                // Add new plan to user's premium plans array
                const user = await User.findById(userId);
                
                // Remove expired plans
                const activePlans = user.premiumPlans.filter(plan => new Date(plan.expiryDate) > new Date());
                
                // Add new plan
                activePlans.push({
                    planName: updatedPayment.planName,
                    expiryDate: expiryDate,
                    purchaseDate: new Date()
                });

                const userPremium = await User.findByIdAndUpdate(
                    userId, 
                    {
                        hasPremiumAccess: true,
                        premiumPlans: activePlans
                    },
                    { new: true } // Return updated document
                ).select('-password');
                
                console.log("Premium access activated for user:", userPremium);
                
                return res.json({
                    success: true,
                    message: "Payment verified and premium membership activated successfully",
                    premiumPlans: userPremium.premiumPlans,
                    user: {
                        hasPremiumAccess: userPremium.hasPremiumAccess,
                        premiumPlans: userPremium.premiumPlans
                    }
                });
            }
             
            return res.json({
                success: true,
                message: "Payment verified successfully",
            });
        } else {
            return res
                .status(400)
                .json({ success: false, message: "Invalid payment signature" });
        }
    } catch (error) {
        console.error(error);
        return res
            .status(500)
            .json({ success: false, message: "Verification failed" });
    }
};
