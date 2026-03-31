// models/Progress.js
// This defines the shape of data saved in MongoDB
// One document per user (identified by username for now)

const mongoose = require('mongoose')

const progressSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,   // one record per user
      trim: true,
    },

    stars: {
      type: Number,
      default: 0,     // total stars collected
    },

    // Each realm tracks: visited (bool) and % complete (0-100)
    realms: {
      sorting: {
        visited:  { type: Boolean, default: false },
        progress: { type: Number,  default: 0 },    // 0-100
      },
      recursion: {
        visited:  { type: Boolean, default: false },
        progress: { type: Number,  default: 0 },
      },
      graphs: {
        visited:  { type: Boolean, default: false },
        progress: { type: Number,  default: 0 },
      },
      puzzles: {
        visited:  { type: Boolean, default: false },
        progress: { type: Number,  default: 0 },
      },
    },

    // Which algorithms has the user visualized
    completedAlgos: {
      type: [String],  // e.g. ['bubble', 'merge']
      default: [],
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
  }
)

module.exports = mongoose.model('Progress', progressSchema)
