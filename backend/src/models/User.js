import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 1,
    maxlength: 50
  }
}, {
  timestamps: true
});

const User = mongoose.model('User', userSchema);

export default User;
