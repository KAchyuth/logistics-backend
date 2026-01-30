// Import mongoose
const mongoose = require('mongoose');

// Define Event schema
const eventSchema = new mongoose.Schema({
    // Event Name
    eventName: {
        type: String,
        required: [true, 'Event name is required'],
        trim: true, // FIXED: was 'trime'
        minlength: [3, 'Event name must be at least 3 characters long'],
        maxlength: [100, 'Event name must be at most 100 characters long']
    },

    // Start Date
    startDate: {
        type: Date,
        required: [true, 'Start date is required']
    },

    // End Date
    endDate: {
        type: Date,
        required: [true, 'End date is required'],
        validate: {
            validator: function(value) {
                return value >= this.startDate;
            }, 
            message: 'End date must be after the start date'
        }
    },

    // Location
    location: {
        type: String,
        required: [true, 'Location is required'],
        trim: true,
        maxlength: [200, 'Location must be at most 200 characters long']
    },

    // Status - FIXED: Upcoming, Ongoing, Closed (with capitals)
    status: {
        type: String,
        enum: {
            values: ['Upcoming', 'Ongoing', 'Closed'],
            message: 'Status must be either Upcoming, Ongoing, or Closed'
        }, 
        default: 'Upcoming'
    },

    // Description (optional)
    description: {
        type: String,
        trim: true,
        maxlength: [500, 'Description must be at most 500 characters long']
    },

    // Who created the event (admin reference) - FIXED: Creator spelling
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Admin',
        required: [true, 'Creator is required']
    }
},
{
    // Automatically add createdAt and updatedAt fields
    timestamps: true
}
);

// Create Event model
const Event = mongoose.model('Event', eventSchema);

// Export Event model
module.exports = Event;