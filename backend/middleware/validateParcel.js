const ALLOWED_SERVICE_TYPES = ['standard', 'express'];

const validateParcel = (req, res, next) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body || {};

  if (!originHubId || typeof originHubId !== 'string' || originHubId.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'originHubId is required and must be a non-empty string.',
    });
  }

  if (
    typeof destinationCity !== 'string' ||
    destinationCity.trim().length === 0
  ) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity is required and must be a non-empty string.',
    });
  }

  if (typeof weightKg !== 'number' || !Number.isFinite(weightKg)) {
    return res.status(400).json({
      success: false,
      message: 'weightKg is required and must be a valid number.',
    });
  }

  if (!ALLOWED_SERVICE_TYPES.includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: `serviceType must be one of: ${ALLOWED_SERVICE_TYPES.join(', ')}.`,
    });
  }

  next();
};

module.exports = validateParcel;
