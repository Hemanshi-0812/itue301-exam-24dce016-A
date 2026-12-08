const allowedServiceTypes = ["standard", "express"];

module.exports = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body || {};
  const errors = [];

  if (typeof destinationCity !== "string" || !destinationCity.trim()) {
    errors.push("Destination city is required");
  }
  if (typeof weightKg !== "number" || !Number.isFinite(weightKg)) {
    errors.push("Weight must be a number");
  } else if (weightKg < 0.1 || weightKg > 30) {
    errors.push("Weight must be between 0.1 and 30 kg");
  }
  if (!allowedServiceTypes.includes(serviceType)) {
    errors.push("Service type must be standard or express");
  }

  if (errors.length) {
    return res.status(400).json({ success: false, message: errors[0], errors });
  }

  req.body.destinationCity = destinationCity.trim();
  return next();
};
