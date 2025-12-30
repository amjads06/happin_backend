const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
  poster: {
    type: String,
    default: "",
  },
  title: {
    type: String,
    required: true,
  },
  date: {
    type: String,
    required: true,
  },
  time: {
    type: String,
    required: true,
  },
  duration: {
    type: String,
    default: "",
  },
  location: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ["Pending", "Approved", "Rejected"],
    default: "Pending",
  },
  price:{
    type: String,
    default:"Free",
  },
  capacity: {
    type: Number,
    default: "_",
  },
  description: {
    type: String,
    default: "",
  },
  venueDetails: {
    type: String,
    required: true,
  },
  category:{
    type:String,
    required:true
  },
  type: {
    type: String,
    enum: ["event", "sport"],
    default: ""
  },
  contact:{
    type:String
  },
  uploadedBy: {
    type: String,
    required: true,
  },
  bookedBy: [
  {
    name: String,
    email: String,
    phone: String,
    totalAmount:Number,
    tickets: Number,
    bookedAt: {
      type: Date,
      default: Date.now
    }
  }
]
});

const events = mongoose.model("events", eventSchema);
module.exports = events;
