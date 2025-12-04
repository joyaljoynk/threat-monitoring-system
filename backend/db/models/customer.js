import mongoose from "mongoose"

const customerSchema= new mongoose.Schema({
    slno:{type:Number},
    name:{type:String,required:true},
    email:{type:String,required:true,unique:true},
    address:{type:String,required:true},
    phone:{type:String,required:true},
    zip:{type:String},
    
    state:{type:String,
        enum: ["active","inactive"],
        default:"active" 
    }

}, { timestamps: true });

export const customer=  mongoose.model("Customer", customerSchema);
