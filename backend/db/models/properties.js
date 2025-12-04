import mongoose from "mongoose"

const propertiesSchema= new mongoose.Schema({
    
    property:{type:String,required:true},
    name: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Customer', 
        required: true 
    },
    email:{type:String,required:true,unique:true},
    address:{type:String,required:true},
    phone:{type:String,required:true},
    zip:{type:String},
    state:{type:String,
        enum: ["active","inactive"],
        default:"active" 
    },
    emailnotify:{type:String},

}, { timestamps: true });

export const Property=  mongoose.model("Property", propertiesSchema);