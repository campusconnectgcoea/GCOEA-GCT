const mongoose = require('mongoose');
const registrationSchema = new mongoose.Schema({
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'CampusItem', required: true },
    eventTitle: { type: String, required: true },
    adminUsername: { type: String, required: true }, // Jis admin ne event banaya tha
    studentName: { type: String, required: true },
    studentEmail: { type: String, default: '' },
    studentBranch: { type: String, default: '' },
    studentCollegeId: { type: String, required: true },
    customAnswers: [{
            question: String,
            answer: String
        }]
}, { timestamps: true });
module.exports = mongoose.model('Registration', registrationSchema);
