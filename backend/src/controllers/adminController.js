import User from "../models/User.js";
import Order from "../models/Order.js";

export const getAnalytics = async (_req, res) => {
  try {
    const [userCount, orderCount, deliveredOrders] = await Promise.all([
      User.countDocuments(),
      Order.countDocuments(),
      Order.find({ status: "delivered" }),
    ]);

    const grossVolume = deliveredOrders.reduce((sum, order) => sum + order.totalPrice, 0);
    const commission = grossVolume * 0.05;

    res.json({
      userCount,
      orderCount,
      grossVolume,
      commission,
    });
  } catch (error) {
    res.status(500).json({ message: "Could not load analytics", error: error.message });
  }
};
