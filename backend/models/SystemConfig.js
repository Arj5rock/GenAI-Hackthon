const mongoose = require('mongoose');

const SystemConfigSchema = new mongoose.Schema({
    vulnerabilityStates: {
        type: Map,
        of: Boolean,
        default: {}
    },
    lastUpdated: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('SystemConfig', SystemConfigSchema);
