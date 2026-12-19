// Kept for clients that discover the API capabilities.
const getModeInfo = (req, res) => {
    res.json({
        success: true,
        data: {
            mode: 'multi',
            description: 'Multi-Instance Mode',
            features: {
                singleInstance: false,
                multiInstance: true
            },
            availableModes: { MULTI: 'multi' }
        }
    });
};

module.exports = { getModeInfo };
