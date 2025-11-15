import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    fullname: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    phoneNumber: {
        type: Number,
        required: true
    },
    password:{
        type:String,
        required:true,
    },
    role:{
        type:String,
        enum:['student','recruiter'],
        required:true
    },
    profile:{
        bio:{type:String},
        skills:[{type:String}],
        resume:{type:String}, // URL to resume file
        resumeOriginalName:{type:String},
        company:{type:mongoose.Schema.Types.ObjectId, ref:'Company'}, 
        profilePhoto:{
            type:String,
            default:""
        }
    },
    hasPremiumAccess: {
        type: Boolean,
        default: false
    },
    premiumPlans: [{
        planName: {
            type: String,
            required: true
        },
        expiryDate: {
            type: Date,
            required: true
        },
        purchaseDate: {
            type: Date,
            default: Date.now
        }
    }]
},{timestamps:true});
export const User = mongoose.model('User', userSchema);