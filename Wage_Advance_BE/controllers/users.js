
import User from "../models/users.js";

export const getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("_id name subscription_active")
      .sort({ name: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    console.error("Error fetching users:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch users.",
    });
  }
};
