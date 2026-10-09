import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
    },
    role: {
        type: String,
        enum: ['customer', 'admin'],
        default: 'customer',
    },
    status:{
        type: String,
        enum: ['Active', 'Inactive'],
        default: 'Active',
    },
    isDeleted: {
        type: Boolean,
        default: false,
        index: true,
    },
    authProvider:{
        type: String,
        enum: ['local', 'google'],
        default: 'local'
    },
    googleId:{
        type:String,
        unique: true,
        sparse: true,
    },
    Resetpassword: {
        otpHash: {
            type: String
        },
        otpExpiresAt:{
            type:Date,
        } ,
        otpAttempts:{
            type: Number,
            default: 0
        },

    }

}, { timestamps: true });

const User = mongoose.model("User", userSchema);

export default User;