const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: {
    type: String,
    required: true,
    unique: true,
    validate: {
      validator: function (v) {
        return v.endsWith(`@${process.env.ALLOWED_EMAIL_DOMAIN}`);
      },
      message: props => `${props.value} is not from an allowed domain.`,
    },
  },
  role: {
    type: String,
    enum: ['student', 'teacher', 'admin'],
    default: 'student',
  },
  password: { type: String },
  deviceId: { type: String  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('User', userSchema);
