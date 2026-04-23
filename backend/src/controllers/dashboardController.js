import Material from "../models/Material.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

export const getDashboard = async (req, res) => {
  try {
    const { role, _id } = req.user;

    if (role === "supplier") {
      const [materials, orders] = await Promise.all([
        Material.find({ supplierId: _id }),
        Order.find({ sellerId: _id }),
      ]);

      const sales = orders
        .filter((order) => ["accepted", "shipped", "delivered"].includes(order.status))
        .reduce((sum, order) => sum + order.totalPrice, 0);

      return res.json({
        totalMaterialsListed: materials.length,
        activeListings: materials.filter((item) => item.isAvailable).length,
        ordersReceived: orders.length,
        pendingRequests: orders.filter((order) => order.status === "pending").length,
        totalSales: sales,
      });
    }

    if (role === "plant") {
      const [purchaseOrders, products, salesOrders] = await Promise.all([
        Order.find({ buyerId: _id, orderType: "material" }),
        Product.countDocuments({ plantId: _id }),
        Order.find({ sellerId: _id, orderType: "product" }),
      ]);

      return res.json({
        rawMaterialPurchased: purchaseOrders.reduce((sum, order) => sum + order.quantity, 0),
        totalPurchaseOrders: purchaseOrders.length,
        inventoryItems: products,
        gasProducedEstimate: salesOrders.reduce((sum, order) => sum + order.quantity, 0),
        revenue: salesOrders
          .filter((order) => ["accepted", "shipped", "delivered"].includes(order.status))
          .reduce((sum, order) => sum + order.totalPrice, 0),
      });
    }

    if (role === "customer") {
      const orders = await Order.find({ buyerId: _id, orderType: "product" });
      return res.json({
        totalOrders: orders.length,
        purchaseHistoryCount: orders.filter((order) => order.status === "delivered").length,
        activeDeliveries: orders.filter((order) => ["accepted", "shipped"].includes(order.status))
          .length,
        amountSpent: orders.reduce((sum, order) => sum + order.totalPrice, 0),
      });
    }

    return res.json({});
  } catch (error) {
    return res.status(500).json({ message: "Could not fetch dashboard", error: error.message });
  }
};
