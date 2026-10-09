import mongoose from "mongoose";
import Order from "../model/orders.js";


// --------------------------------------------------
// GET CUSTOMER ORDERS
// --------------------------------------------------

export const HandleGetAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user.id,

      // Do not show orders that customer has
      // removed from their history.
      hiddenFromUser: {
        $ne: true,
      },
    })
      .populate(
        "items.product",
        "name imageUrl price"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      orders,
    });

  } catch (error) {
    console.error(
      "Get order history error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch order history.",
    });
  }
};


// --------------------------------------------------
// HIDE CUSTOMER ORDER FROM HISTORY
// --------------------------------------------------

export const HandleDeleteOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      user: req.user.id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    // --------------------------------------------------
    // IMPORTANT:
    // Never permanently delete a financial/order record.
    //
    // Instead, hide it from the customer's history.
    // --------------------------------------------------

    if (order.hiddenFromUser === true) {
      return res.status(200).json({
        success: true,
        message: "Order is already removed from your history.",
        orderId: order._id,
      });
    }

    order.hiddenFromUser = true;

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order removed from your history.",
      orderId: order._id,
    });

  } catch (error) {
    console.error(
      "Delete order error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to remove order from history.",
    });
  }
};


// --------------------------------------------------
// GET ALL ORDERS — ADMIN
// --------------------------------------------------

export const HandleGetAdminOrders = async (req, res) => {
  try {
    const allOrders = await Order.find({
        hiddenFromAdmin: { $ne: true },
      })
      .populate(
        "items.product",
        "name category imageUrl price"
      )
      .populate(
        "user",
        "fullName email"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      orders: allOrders,
    });

  } catch (error) {
    console.error(
      "Get admin orders error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders.",
    });
  }
};


export const HandleAdminHideOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    order.hiddenFromAdmin = true;

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order removed from admin list.",
      orderId: order._id,
    });
  } catch (error) {
    console.error("Admin order deletion error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to remove order.",
    });
  }
};