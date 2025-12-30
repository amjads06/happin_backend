const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
    default: "",
  },
  profile: {
    type: String,
    default: "",
  },
  bio: {
    type: String,
    default: "Happin User",
  },
  role: {
    type: String,
    default: "user",
  },
  bookedEvents: [
    {
      eventId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "events",
        required: true,
      },
      bookingId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
      },
      bookedAt: {
        type: Date,
        default: Date.now,
      },
      totalAmount:{
        type:Number
      },
      tickets:{
        type:Number
      }
    }
  ]
});

const users = mongoose.model("users", userSchema);
module.exports = users;
