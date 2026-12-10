import User from "../models/users.js";
import connectDB from "../config/db_connection.js";
import mongoose from "mongoose";

const seedUsers = async () => {
  try {
    await connectDB();

    const users = [
      { name: "User A", subscription_active: true },
      { name: "User B", subscription_active: true },
    ];

    await User.insertMany(users);

    console.log("Users seeded successfully");
  } catch (error) {
    console.error("Error seeding users:", error);
    throw error;
  }
};

seedUsers()
  .catch(() => {
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });

export default seedUsers;
