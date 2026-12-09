const mongoose = require('mongoose');
const { hashPassword, isPasswordHash } = require('../utils/password');
const adminSchema = new mongoose.Schema({
    username: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: '' },
    clubCommittee: { type: [String], default: [] },
    active: { type: Boolean, default: true },
    password: { type: String, required: true }
}, { timestamps: true });
adminSchema.pre('save', async function () { if (this.isModified('password') && !isPasswordHash(this.password))
    this.password = await hashPassword(this.password); });
module.exports = mongoose.model('Admin', adminSchema);
