const mongoose = require('mongoose');
const campusItemSchema = new mongoose.Schema({
    title: { type: String, required: true }, type: { type: String, enum: ['Event', 'Club', 'Committee', 'Recruitment'], required: true },
    organization: { type: String, default: '' }, description: { type: String, default: '' }, date: { type: String }, capacity: { type: Number },
    status: { type: String, enum: ['Draft', 'Pending Approval', 'Approved', 'Rejected', 'Paused', 'Closed'], default: 'Draft' }, createdBy: { type: String },
    customQuestions: [{ question: { type: String, required: true }, answerType: { type: String, enum: ['short_answer', 'paragraph', 'multiple_choice', 'checkboxes', 'dropdown', 'date', 'image', 'video', 'text'], required: true }, options: { type: [String], default: [] }, required: { type: Boolean, default: false } }]
}, { timestamps: true });
module.exports = mongoose.model('CampusItem', campusItemSchema);
