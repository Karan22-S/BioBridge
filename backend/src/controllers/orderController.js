import Material from "../models/Material.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import Notification from "../models/Notification.js";

const createNotification = async ({ userId, title, message, entityType, entityId }) => {
  await Notification.create({ userId, title, message, entityType, entityId });
};

export const createOrder = async (req, res) => {
  try {
    const { orderType, materialId, productId, quantity, paymentMode } = req.body;
    if (!quantity || Number(quantity) <= 0) {
      return res.status(400).json({ message: "Quantity must be greater than 0" });
    }
    if (!["material", "product"].includes(orderType)) {
      return res.status(400).json({ message: "Invalid order type" });
    }
    if (orderType === "material" && req.user.role !== "plant") {
      return res.status(403).json({ message: "Only biogas suppliers can buy raw material" });
    }
    if (orderType === "product" && req.user.role !== "customer") {
      return res.status(403).json({ message: "Only customers can buy biogas products" });
    }

    let item;
    let sellerId;
    let totalPrice;

    if (orderType === "material") {
      item = await Material.findOneAndUpdate(
        { _id: materialId, isAvailable: true },
        { isAvailable: false },
        { new: true },
      );
      if (!item) return res.status(409).json({ message: "Material is already locked or unavailable" });
      sellerId = item.supplierId;
      totalPrice = item.price * quantity;

    } else {
      item = await Product.findOneAndUpdate(
        { _id: productId, isAvailable: true },
        { isAvailable: false },
        { new: true },
      );
      if (!item) return res.status(409).json({ message: "Product is already locked or unavailable" });
      sellerId = item.plantId;
      totalPrice = item.price * quantity;

    }

    if (sellerId.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "You cannot place an order on your own listing" });
    }

    const order = await Order.create({
      orderType,
      materialId,
      productId,
      buyerId: req.user._id,
      sellerId,
      quantity,
      totalPrice,
      paymentMode,
      statusHistory: [{ status: "pending" }],
    });

    await Promise.all([
      createNotification({
        userId: sellerId,
        title: "New order request",
        message: `You received a new ${orderType} order.`,
        entityType: "order",
        entityId: order._id,
      }),
      createNotification({
        userId: req.user._id,
        title: "Order placed",
        message: "Your order request has been submitted.",
        entityType: "order",
        entityId: order._id,
      }),
    ]);

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: "Could not create order", error: error.message });
  }
};

export const listOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      $or: [{ buyerId: req.user._id }, { sellerId: req.user._id }],
    })
      .populate("buyerId", "name role")
      .populate("sellerId", "name role")
      .populate("materialId")
      .populate("productId")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch orders", error: error.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status, transportPartner, paymentStatus } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.sellerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only seller can update status" });
    }

    const allowedStatuses = ["accepted", "rejected", "shipped", "delivered"];
    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status update" });
    }

    if (status) {
      const validTransitions = {
        pending: ["accepted", "rejected"],
        accepted: ["shipped", "rejected"],
        shipped: ["delivered"],
        delivered: [],
        rejected: [],
      };
      const current = order.status;
      if (!validTransitions[current]?.includes(status)) {
        return res.status(400).json({ message: `Cannot change status from ${current} to ${status}` });
      }
      order.status = status;
      order.statusHistory.push({ status });
    }
    if (transportPartner !== undefined) order.transportPartner = transportPartner;
    if (paymentStatus !== undefined) order.paymentStatus = paymentStatus;

    await order.save();

    if (status === "rejected") {
      if (order.orderType === "material" && order.materialId) {
        await Material.findByIdAndUpdate(order.materialId, { isAvailable: true });
      }
      if (order.orderType === "product" && order.productId) {
        await Product.findByIdAndUpdate(order.productId, { isAvailable: true });
      }
    }

    if (status === "delivered") {
      order.paymentStatus = "paid";
      await order.save();
    }

    await createNotification({
      userId: order.buyerId,
      title: "Order updated",
      message: `Your order is now ${order.status}.`,
      entityType: "order",
      entityId: order._id,
    });

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "Could not update order", error: error.message });
  }
};
