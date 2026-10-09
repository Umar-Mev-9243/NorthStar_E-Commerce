import razorpay from "../services/RazorpayPaymentService.js";
import Product from "../model/products.js";
import crypto from "crypto";
import Order from "../model/orders.js";
import mongoose from "mongoose";


export const HandleCreateOrder = async (req, res) => {
  try {
    const { items, address } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty.",
      });
    }

    if (!address) {
      return res.status(400).json({
        success: false,
        message: "Delivery address is required.",
      });
    }

    // --------------------------------------------------
    // Validate address
    // --------------------------------------------------

    if (
      !address.fullName ||
      !address.phone ||
      !address.street ||
      !address.city ||
      !address.state ||
      !address.postalCode
    ) {
      return res.status(400).json({
        success: false,
        message: "Complete delivery address is required.",
      });
    }

    // --------------------------------------------------
    // Get product IDs
    // --------------------------------------------------

    const productIds = items.map((item) => item.productId);

    // --------------------------------------------------
    // Get products from database
    // NEVER trust frontend prices
    // --------------------------------------------------

    const products = await Product.find({
      _id: { $in: productIds },
    });

    let subtotalAmount = 0;

    const orderItems = [];

    // --------------------------------------------------
    // Validate cart and calculate subtotal
    // --------------------------------------------------

    for (const item of items) {
      const quantity = Number(item.quantity);

      if (!Number.isInteger(quantity) || quantity <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid product quantity.",
        });
      }

      const product = products.find(
        (product) =>
          product._id.toString() ===
          item.productId.toString()
      );

      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product not found: ${item.productId}`,
        });
      }

      // --------------------------------------------------
      // Check stock
      // --------------------------------------------------

      if (product.stock < quantity) {
        return res.status(409).json({
          success: false,
          message: `${product.name} does not have enough stock.`,
        });
      }

      // --------------------------------------------------
      // Backend authoritative subtotal
      // --------------------------------------------------

      subtotalAmount +=
        Number(product.price) * quantity;

      orderItems.push({
        product: product._id,
        quantity,
        price: Number(product.price),
      });
    }

    // --------------------------------------------------
    // Backend authoritative shipping
    // Free shipping at ₹150+
    // --------------------------------------------------

    const shippingAmount =
      subtotalAmount >= 150
        ? 0
        : 12;

    // --------------------------------------------------
    // Backend authoritative final total
    // --------------------------------------------------

    const totalAmount =
      subtotalAmount + shippingAmount;

    // --------------------------------------------------
    // Convert INR → paise
    // --------------------------------------------------

    const amountInPaise =
      Math.round(totalAmount * 100);

    // --------------------------------------------------
    // Create Razorpay TEST order
    // --------------------------------------------------

    const razorpayOrder =
      await razorpay.orders.create({
        amount: amountInPaise,
        currency: "INR",
        receipt: `receipt_${Date.now()}`,
      });

    // --------------------------------------------------
    // Create NORTH STAR order
    // --------------------------------------------------

    const order = await Order.create({
      user: req.user.id,

      items: orderItems,

      totalAmount,

      orderStatus: "pending",

      paymentStatus: "pending",

      paymentMethod: "razorpay",

      razorpayOrderId:
        razorpayOrder.id,

      shippingAddress: {
        fullName: address.fullName,
        phone: address.phone,
        addressLine: address.street,
        city: address.city,
        state: address.state || "Madhya Pradesh",
        postalCode: address.postalCode,
        country: address.country || "India",
      },
    });

    // --------------------------------------------------
    // Send backend-authoritative payment data
    // --------------------------------------------------

    return res.status(201).json({
      success: true,

      keyId:
        process.env.RAZORPAY_API_KEY,

      razorpayOrderId:
        razorpayOrder.id,

      amount:
        razorpayOrder.amount,

      currency:
        razorpayOrder.currency,

      orderId:
        order._id,

      // Useful for frontend display
      subtotal: subtotalAmount,
      shipping: shippingAmount,
      total: totalAmount,
    });

  } catch (error) {
    console.error(
      "Create payment order error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to create payment order.",
    });
  }
};

export const HandleVerifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    // --------------------------------------------------
    // 1. Validate Razorpay response
    // --------------------------------------------------

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Incomplete payment information.",
      });
    }

    // --------------------------------------------------
    // 2. Find OUR order first
    // Never trust order details from frontend
    // --------------------------------------------------

    const order = await Order.findOne({
      razorpayOrderId: razorpay_order_id,
      user: req.user.id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    // --------------------------------------------------
    // 3. Prevent duplicate verification
    // --------------------------------------------------

    if (order.paymentStatus === "paid") {
      return res.status(200).json({
        success: true,
        message: "Payment already verified.",
        orderId: order._id,
      });
    }

    // --------------------------------------------------
    // 4. Verify Razorpay signature
    // --------------------------------------------------

    const generatedSignature =
      crypto
        .createHmac(
          "sha256",
          process.env.RAZORPAY_SECRET_KEY
        )
        .update(
          `${order.razorpayOrderId}|${razorpay_payment_id}`
        )
        .digest("hex");

    if (
      generatedSignature !==
      razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature.",
      });
    }

    // --------------------------------------------------
    // 5. Fetch payment from Razorpay
    // --------------------------------------------------

    const payment =
      await razorpay.payments.fetch(
        razorpay_payment_id
      );

    // --------------------------------------------------
    // 6. Make sure payment belongs to our order
    // --------------------------------------------------

    if (
      payment.order_id !==
      order.razorpayOrderId
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Payment does not belong to this order.",
      });
    }

    // --------------------------------------------------
    // 7. Verify payment amount
    // Backend order amount is authoritative
    // --------------------------------------------------

    const expectedAmount =
      Math.round(
        Number(order.totalAmount) * 100
      );

    if (
      Number(payment.amount) !==
      expectedAmount
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Payment amount does not match order amount.",
      });
    }

    // --------------------------------------------------
    // 8. Verify currency
    // --------------------------------------------------

    if (payment.currency !== "INR") {
      return res.status(400).json({
        success: false,
        message:
          "Payment currency does not match.",
      });
    }

    // --------------------------------------------------
    // 9. Payment must be captured
    // --------------------------------------------------

    if (
      payment.status !== "captured" &&
      payment.captured !== true
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Payment has not been captured.",
      });
    }

    // --------------------------------------------------
    // 10. Reduce stock atomically
    // --------------------------------------------------

    const session =
      await mongoose.startSession();

    try {
      let result;

      await session.withTransaction(async () => {
        // Re-fetch order inside transaction
        const currentOrder =
          await Order.findOne({
            _id: order._id,
            razorpayOrderId:
              razorpay_order_id,
            user: req.user.id,
          }).session(session);

        if (!currentOrder) {
          const error = new Error(
            "Order not found."
          );

          error.statusCode = 404;

          throw error;
        }

        // Already paid by another request
        if (
          currentOrder.paymentStatus === "paid"
        ) {
          result = {
            alreadyPaid: true,
            orderId: currentOrder._id,
          };

          return;
        }

        // --------------------------------------------------
        // Reduce stock for every product
        // Atomic stock check prevents negative stock
        // --------------------------------------------------

        for (const item of currentOrder.items) {
          const updatedProduct =
            await Product.findOneAndUpdate(
              {
                _id: item.product,

                stock: {
                  $gte: item.quantity,
                },
              },

              {
                $inc: {
                  stock: -item.quantity,
                },
              },

              {
                returnDocument: 'after',
                session,
              }
            );

          if (!updatedProduct) {
            const error = new Error(
              "One or more products are no longer available in the requested quantity."
            );

            error.statusCode = 409;

            throw error;
          }
        }

        // --------------------------------------------------
        // Mark order as paid
        // --------------------------------------------------

        currentOrder.paymentStatus =
          "paid";

        currentOrder.orderStatus =
          "confirmed";

        currentOrder.razorpayPaymentId =
          razorpay_payment_id;

        await currentOrder.save({
          session,
        });

        result = {
          alreadyPaid: false,
          orderId: currentOrder._id,
        };
      });


      return res.status(200).json({
        success: true,

        message: result.alreadyPaid
          ? "Payment already verified."
          : "Payment verified successfully.",

        orderId: result.orderId,
      });

    } finally {
      await session.endSession();
    }


  } catch (error) {
    console.error(
      "Payment verification error:",
      error
    );

    return res.status(
      error.statusCode || 500
    ).json({
      success: false,
      message:
        error.message ||
        "Payment verification failed.",
    });
  }
};
