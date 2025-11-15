import mongoose from 'mongoose'

const paymentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    razorpayOrderId: String,
    razorpayPaymentId: String,
    signature: String,
    amount: Number,
    planName: String,
    purchaseType: {
        type: String,
        enum: ["premium_membership", "other"],
        default: "other"
    },
    status: {
        type: String,
        enum: ["created", "success", "failed"],
        default: "created"
    }
}, { timestamps: true });

const payment = mongoose.model("Payment", paymentSchema);
export default payment;
