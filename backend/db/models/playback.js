import mongoose from "mongoose"

const playbackSchema =new mongoose.Schema({
    
    date:{type:Date,required:true},
    enddate:{type:Date,required:true},
    property:{type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true},
    customer:{type: mongoose.Schema.Types.ObjectId, ref:"Customer",required:true},
    
    category:{
        type:String,
        required:true
    },
   priority:{
    type:String,
    enum:["High","Low","Medium"],
    required:true,
    default:"Low"
   } ,
   footage:{
    type:String,
    enum:["Yes","No"],
    default:"No"
   },
   state:{type:String,
        enum: ["active","inactive"],
        default:"active" 
    },
    status:{type:String,
      enum:["reported","accepted"],
      default:"reported"
    },
   url:{type:String},
   reporter:{type:String},
   summary: { type: String },
   incidentId: { type: Number, unique: true }, 
   comments: [
    {
      text: { type: String, required: true },
      author: { type: String, required: true },
      authorRole: { type: String, enum: ["Admin","Supervisor", "Staff", "Customer"], default: "Admin" },
      createdAt: { type: Date, default: Date.now },
    },
  ],

},{timestamps:true})
playbackSchema.pre("save", async function (next) {
     if (this.isNew) {
       const lastIncident = await mongoose.model("Playback").findOne().sort({ incidentId: -1 });
       this.incidentId = lastIncident ? lastIncident.incidentId + 1 : 1;
     }
     next();
   });

export const Playback=mongoose.model("Playback",playbackSchema);