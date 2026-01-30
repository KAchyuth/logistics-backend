//Import Mongoose
const mongoose = require('mongoose');

// Import bcrypt
const bcrypt = require('bcryptjs');

//create admin schema
const adminSchema = new mongoose.Schema({
    //Admin-username - unique identifier
    username: {
        type: String,
        required: [true, 'Username is required'],
        unique: true,
        trim: true,
        minlength: [3, 'Username must be at least 3 characters'],
        maxlength: [20, 'Username must be at most 20 characters']
    },

    //Admin Mail - unique email
    email: {
        type: String,
        required: [true, 'Admin email is required'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
    },

    //Password (will be hashed later)
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters']
    },

    //Role (superadmin/admin)
    role: {
        type: String, 
        enum: ['superadmin', 'admin'],
        default: 'admin'
    }
},
{
    //Automatically add createdAt and updatedAt fields
    timestamps: true
}
);


// Hash password before saving
adminSchema.pre('save', async function(next) {
  // Only hash if password is modified
  if (!this.isModified('password')) {
    return ;
  }

  try {
    // Generate salt and hash password
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    
  } catch (error) {
    next(error);
  }
});

// Method to compare passwords
adminSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const Admin = mongoose.model('Admin', adminSchema);

module.exports = Admin;

