const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Customer = require("../models/Customer");

exports.register = async (req, res) => {
  const { name, email, password, phone } = req.body || {};
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const normalizedPhone = typeof phone === "string" ? phone.trim() : phone;

  if (typeof name !== "string" || !name.trim() || !normalizedEmail || typeof password !== "string" || !password) {
    return res.status(400).json({ success: false, message: "Name, email, and password are required" });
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
    role: "customer"
  });

  return res.status(201).json({
    success: true,
    customer: {
      id: customer._id,
      name: customer.name,
      email: customer.email,
      role: customer.role
    }
  });
};

exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  const customer = await Customer.findOne({
    email: typeof email === "string" ? email.trim().toLowerCase() : ""
  }).select("+password");

  if (!customer || typeof password !== "string" || !(await bcrypt.compare(password, customer.password))) {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }

  const token = jwt.sign(
    { id: customer._id.toString(), role: customer.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  return res.status(200).json({
    success: true,
    token,
    customer: {
      id: customer._id,
      name: customer.name,
      email: customer.email,
      role: customer.role
    }
  });
};
