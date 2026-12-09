const mongoose = require('mongoose');
const kctSchema = new mongoose.Schema({
    points: { type: Map, of: Number, default: () => new Map() },
    matches: [{ gameName: { type: String, required: true }, category: { type: String, default: 'Boys + Girls' }, round: { type: String, default: 'Qualifier' }, matchNumber: { type: Number, default: 1 }, date: { type: String, required: true }, time: { type: String, required: true }, team1: { type: String, required: true }, team2: { type: String, required: true }, winner: { type: String, default: '' }, venue: { type: String, default: '' }, notes: { type: String, default: '' } }]
}, { timestamps: true });
module.exports = mongoose.model('KCT', kctSchema);
