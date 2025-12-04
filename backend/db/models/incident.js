import mongoose from "mongoose";

const incidentSchema = new mongoose.Schema({
  incidentId: { type: Number, unique: true },  // auto-increment field

  date: { type: Date, required: true },
  property: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true },
  dispatch: { type: String, enum: ["Yes", "No"], default: "No" },
  category: { type: String, required: true },
  talkdown: { type: String, enum: ["Yes", "No"], default: "No" },
  reporter: { type: String, required: true },
  security: { type: String },
  summary: { type: String },
  state:{type:String,
        enum: ["active","inactive"],
        default:"active" 
    },
  url: { type: String, required: true },
  
    status:{type:String,
      enum:["reported","accepted"],
      default:"reported"
    },
    image: { type: String,default:"" }, 
    comments: [
  {
    text: { type: String, required: true },
    author: { type: String, required: true }, 
    authorRole: { type: String, enum: ["Admin", "Supervisor","Customer", "staff"], default: "Admin" },
    timestamp: { type: Date, default: Date.now },
  },
],

  
  priority: { type: String, enum: ["High", "Low", "Medium"], default: "Low" },
}, { timestamps: true });

incidentSchema.pre("save", async function (next) {
  if (this.isNew) {
    const lastIncident = await mongoose.model("incident").findOne().sort({ incidentId: -1 });
    this.incidentId = lastIncident ? lastIncident.incidentId + 1 : 1;
  }
  next();
});

export const Incident = mongoose.model("incident", incidentSchema);
