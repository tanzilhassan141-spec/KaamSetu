require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/user");

const createAdmin = async () => {
  try {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    const phone = process.env.ADMIN_PHONE;

    if (!email || !password || !phone) {
      throw new Error("Admin credentials are missing");
    }

    if (password.length < 12) {
      throw new Error("Admin password must have at least 12 characters");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected successfully");

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log("Account already exists with this email");
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await User.create({
      name: "KaamSetu Admin",
      email,
      password: hashedPassword,
      phone,
      role: "admin",
    });

    console.log("Admin account created successfully");
    console.log("Admin email:", email);

  } catch (error) {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();