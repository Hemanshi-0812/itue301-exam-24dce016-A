require("dotenv").config();

const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const Customer = require("../models/Customer");
const Hub = require("../models/Hub");

const seed = async () => {
  await connectDB();

  try {
    await Hub.deleteMany({});
    await Customer.deleteMany({
      email: { $in: ["agent@swiftparcel.com", "admin@swiftparcel.com", "customer@swiftparcel.com"] }
    });

    const [agentPassword, adminPassword, customerPassword] = await Promise.all([
      bcrypt.hash("Agent@123", 10),
      bcrypt.hash("Admin@123", 10),
      bcrypt.hash("Customer@123", 10)
    ]);

    await Hub.insertMany([
      { name: "Central Hub", city: "Mumbai", pincode: "400001", isOperational: true },
      { name: "North Hub", city: "Delhi", pincode: "110001", isOperational: true },
      { name: "Harbor Hub", city: "Chennai", pincode: "600001", isOperational: false }
    ]);
    await Customer.create([
      {
        name: "SwiftParcel Agent",
        email: "agent@swiftparcel.com",
        password: agentPassword,
        role: "agent"
      },
      {
        name: "SwiftParcel Admin",
        email: "admin@swiftparcel.com",
        password: adminPassword,
        role: "admin"
      },
      {
        name: "Demo Customer",
        email: "customer@swiftparcel.com",
        password: customerPassword,
        role: "customer"
      }
    ]);

    console.log("Seed data created.");
    console.log("Agent: agent@swiftparcel.com / Agent@123");
    console.log("Admin: admin@swiftparcel.com / Admin@123");
    console.log("Demo customer: customer@swiftparcel.com / Customer@123");
  } finally {
    const mongoose = require("mongoose");
    await mongoose.disconnect();
  }
};

seed().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exitCode = 1;
});
