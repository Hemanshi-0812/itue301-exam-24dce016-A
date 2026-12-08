const NodeCache = require("node-cache");
const Hub = require("../models/Hub");

const cache = new NodeCache();

exports.getHubs = async (req, res) => {
  const cachedHubs = cache.get("hubs:all");
  if (cachedHubs) {
    res.set("X-Cache", "HIT");
    return res.status(200).json({ success: true, hubs: cachedHubs });
  }

  const hubs = await Hub.find().sort({ name: 1 });
  cache.set("hubs:all", hubs, 60);
  res.set("X-Cache", "MISS");
  return res.status(200).json({ success: true, hubs });
};

exports.toggleHub = async (req, res) => {
  const hub = await Hub.findById(req.params.id);
  if (!hub) {
    return res.status(404).json({ success: false, message: "Hub not found" });
  }

  hub.isOperational = !hub.isOperational;
  await hub.save();
  cache.del("hubs:all");

  return res.status(200).json({ success: true, hub });
};
