import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
    usernm: { type: String, required: true },
    email: { type: String, required: true},
    password: { type: String,required : true  },
    isVerified: { type: Boolean, default: false },
    resetPasswordToken: String,
    resetPasswordExpiresAt: Date,
    verificationToken: String,
    verificationTokenExpiresAt: Date,
    role: {
        type: String,
        enum: ["admin", "user", "customer", "supervisor", "staff"],
        default: "user"   // default role
    },
    state:{type:String,
        enum: ["active","inactive"],
        default:"active" //default state set to active
    },
    customer: { 
            type: mongoose.Schema.Types.ObjectId, 
            ref: 'Customer', 
             
        },
    property:{type: mongoose.Schema.Types.ObjectId, ref: "Property",},
    phone:{type:String}
});
export const User = mongoose.model("User", userSchema); 