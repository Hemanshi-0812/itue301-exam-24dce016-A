const { randomInt } = require("crypto");
const Customer = require("../models/Customer");
const Hub = require("../models/Hub");
const Parcel = require("../models/Parcel");
const parcelEvents = require("../events/parcelEvents");

const statusFlow = ["booked", "in-transit", "out-for-delivery", "delivered"];

exports.createParcel = async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;
  const originHub = await Hub.findById(originHubId);

  if (!originHub || !originHub.isOperational) {
    return res.status(400).json({ success: false, message: "Origin hub does not exist or is not operational" });
  }

  const baseCharge = 50 + 20 * weightKg;
  const charge = Math.round(baseCharge * (serviceType === "express" ? 1.5 : 1));
  const trackingId = `SP${Date.now()}${String(randomInt(0, 10000)).padStart(4, "0")}`;
  const parcel = await Parcel.create({
    trackingId,
    customerId: req.user.id,
    originHubId,
    destinationCity,
    weightKg,
    serviceType,
    charge
  });

  res.status(201).json({ success: true, parcel });

  setImmediate(async () => {
    try {
      const customer = await Customer.findById(req.user.id).select("email");
      if (customer) {
        parcelEvents.emit("parcel-booked", {
          trackingId: parcel.trackingId,
          destinationCity: parcel.destinationCity,
          email: customer.email
        });
      }
    } catch (error) {
      console.error("[NOTIFY] unable to load customer email:", error.message);
    }
  });
};

exports.getMyParcels = async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate("originHubId", "name city");

  return res.status(200).json({ success: true, parcels });
};

exports.cancelParcel = async (req, res) => {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) {
    return res.status(404).json({ success: false, message: "Parcel not found" });
  }
  if (parcel.customerId.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: "You cannot cancel this parcel" });
  }
  if (parcel.status !== "booked") {
    return res.status(400).json({ success: false, message: "Only booked parcels can be cancelled" });
  }

  parcel.status = "cancelled";
  await parcel.save();
  return res.status(200).json({ success: true, parcel });
};

exports.updateParcelStatus = async (req, res) => {
  const { status } = req.body || {};
  if (!status || !statusFlow.includes(status)) {
    return res.status(400).json({ success: false, message: "Invalid parcel status" });
  }

  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) {
    return res.status(404).json({ success: false, message: "Parcel not found" });
  }

  const currentIndex = statusFlow.indexOf(parcel.status);
  const newIndex = statusFlow.indexOf(status);
  if (currentIndex < 0 || newIndex !== currentIndex + 1) {
    return res.status(400).json({ success: false, message: "Parcel status must advance one step at a time" });
  }

  parcel.status = status;
  await parcel.save();
  return res.status(200).json({ success: true, parcel });
};
