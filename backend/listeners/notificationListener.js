const parcelEvents = require("../events/parcelEvents");

parcelEvents.on("parcel-booked", async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()}`);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log(`[NOTIFY] done ${new Date().toISOString()}`);
    console.log(`[NOTIFY] SMS simulated for ${trackingId} to ${email} (${destinationCity})`);
  } catch (error) {
    console.error("[NOTIFY] failed:", error.message);
  }
});
