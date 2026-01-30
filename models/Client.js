// Import mongoose
const mongoose = require('mongoose');

// Import bcrypt at the top
const bcrypt = require('bcryptjs');

// Create client schema
const clientSchema = new mongoose.Schema({
    // Client ID - unique identifier
    clientId: {
        type: String,
        required: [true, 'Client ID is required'],
        unique: true,
        trim: true
    },

    // Client Name
    name: {
        type: String,
        required: [true, 'Client name is required'],
        trim: true,
        minlength: [3, 'Name must be at least 3 characters'],
        maxlength: [50, 'Name must be at most 50 characters']
    },

    // Client Email
    email: {
        type: String,
        required: [true, 'Client email is required'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
    },

    // Client Phone Number
    phone: {
        type: String, 
        required: [true, 'Client phone number is required'],
        trim: true,
        match: [/^[0-9]{10}$/, 'Phone number must be 10 digits']
    },

    // Password (will be hashed later)
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters']
    },

    // Project Name 
    projectName: {
        type: String,
        required: [true, 'Project name is required'],
        trim: true
    },

    // Status (Active/Inactive) - FIXED capitalization
    status: {
        type: String,
        enum: ['Active', 'Inactive'],
        default: 'Active'
    },

    // Who created this client (admin reference)
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Admin'
    }
},
{
    // Automatically add createdAt and updatedAt fields
    timestamps: true
}
);

// Hash password before saving
clientSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return ;
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    
  } catch (error) {
    next(error);
  }
});

// Method to compare passwords
clientSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const Client = mongoose.model('Client', clientSchema);

module.exports = Client;