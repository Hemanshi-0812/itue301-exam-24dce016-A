const bcrypt = require("bcryptjs");
const Customer = require("../models/Customer");

exports.createUser = async (req, res) => {
  const { name, email, password, phone, role } = req.body || {};
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const normalizedPhone = typeof phone === "string" ? phone.trim() : phone;

  if (typeof name !== "string" || !name.trim() || !normalizedEmail
    || typeof password !== "string" || !password) {
    return res.status(400).json({ success: false, message: "Name, email, and password are required" });
  }
  if (!["agent", "admin"].includes(role)) {
    return res.status(400).json({ success: false, message: "Role must be agent or admin" });
  }
  if (normalizedPhone !== undefined && normalizedPhone !== null && normalizedPhone !== ""
    && (typeof normalizedPhone !== "string" || !/^\d{10}$/.test(normalizedPhone))) {
    return res.status(400).json({ success: false, message: "Phone must be a 10-digit number" });
  }

  const existingCustomer = await Customer.exists({ email: normalizedEmail });
  if (existingCustomer) {
    return res.status(409).json({ success: false, message: "Email already registered" });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const customer = await Customer.create({
    name: name.trim(),
    email: normalizedEmail,
    password: passwordHash,
    phone: normalizedPhone || undefined,
    role
  });

  return res.status(201).json({
    success: true,
    id: customer._id,
    name: customer.name,
    email: customer.email,
    role: customer.role
  });
};
