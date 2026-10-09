import User from '../model/user.js';
import bcrypt from 'bcrypt';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from "../services/AuthService.js";
import mongoose from 'mongoose';



export const HandleRegisterRoute =  async (req, res) => {
  const { fullName, email, password } = req.body;

  if(!password || password.length < 6){
    return res.status(400).json({message: "password must be at least 6 characters"})
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ message: 'User already exists' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({ fullName, email, password: hashedPassword });
  const safeUser = {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
  };

  if (!user) {
    return res.status(500).json({ message: 'Failed to create user' });
  }
  // console.log('User created:', user);

  const accesstoken = generateAccessToken(user);
  const refreshtoken = generateRefreshToken(user, '7d'); // Example: Refresh token valid for 7 days

  res.cookie('refreshToken', refreshtoken, {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production"
    ? "none"
    : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000
});

  res.status(201).json({
     message: 'User created successfully',
     token: accesstoken,
     user: safeUser,
    });
}

export const HandleLoginRoute = async (req, res) => {
  const { email, password, rememberMe } = req.body;
  // console.log('Login request received:', { email, password });

  if(!password || password.length < 6){
    return res.status(400).json({message: "password must be at least 6 characters"})
  }

  const user = await User.findOne({ email });

  if (!user) {
    return res.status(401).json({ message: 'user does not exist' });
  }

  if(user.authProvider === 'google') return res.status(400).json({message:'This account uses Google Login. Please continue with Google.'})

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    return res.status(401).json({ message: 'Invalid password' });
  }

  const accesstoken = generateAccessToken(user);
  const refreshtoken = generateRefreshToken(user, '7d'); // Example: Refresh token valid for 7 days

  res.cookie('refreshToken', refreshtoken, {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production"
    ? "none"
    : "lax", // Adjust based on your requirements
    ...(rememberMe && {
      maxAge: rememberMe && 7 * 24 * 60 * 60 * 1000, // Example: 7 days in milliseconds
    })
  });

  const safeUser = {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role
  };

  res.json({ 
    message: 'Login successful',
    token: accesstoken,
    user: safeUser
   });

}

export const HandleAuthMeRoute = async (req, res) => {
  const user = await User.findById(req.user.id).select('-password').sort({ createdAt: -1 });

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  res.json({ user });
  
}

export const HandleRefreshTokenRoute = async (req, res) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token not found",
      });
    }

    const decoded = verifyRefreshToken(refreshToken);

    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired refresh token",
      });
    }

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const accessToken = generateAccessToken(user);

    return res.status(200).json({
      success: true,
      token: accessToken,
    });
  } catch (error) {
    console.error("Refresh token error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to refresh access token",
    });
  }
};

export const HandleLogoutRoute = async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    // Mark user as logged out
    await User.findByIdAndUpdate(
      req.user.id,
      { $set: { status: "Inactive" } },
      { runValidators: true }
    );

    // Clear the refresh-token cookie
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite:
        process.env.NODE_ENV === "production"
          ? "none"
          : "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    console.error("Logout error:", error);

    return res.status(500).json({
      success: false,
      message: "Logout failed",
    });
  }
};


export const HandleGetNewUser = async (req, res) => {
  try {
    const newSignupUsers = await User.find({}).select('-password').sort({ createdAt: -1 });

    if (!newSignupUsers) {
      return res.status(404).json({ message: 'No new signup users found' });
    }

    res.json({ users: newSignupUsers });

  } catch (error) {
    res.status(500).json({ message: 'Error fetching new signup users' });
  }
}

export const HandleGetAllCustomers = async (req, res) => {
  try {
    const customers = await User.aggregate([
      {
        $match: {
          role: "customer",
          isDeleted: { $ne: true },
        },
      },

      {
        $lookup: {
          from: "orders",
          localField: "_id",
          foreignField: "user",
          as: "customerOrders",
        },
      },

      {
        $project: {
          fullName: 1,
          email: 1,
          status: 1,

          orders: {
            $size: "$customerOrders",
          },

          spent: {
            $sum: "$customerOrders.totalAmount",
          },

          last: {
            $max: "$customerOrders.createdAt",
          },
        },
      },
    ]);

    return res.status(200).json({
      customers,
    });

  } catch (error) {
    console.error("Get all customers error:", error);

    return res.status(500).json({
      message: "Failed to fetch customers.",
    });
  }
};

export const HandleDeleteCustomer = async (req, res) => {
  try {
    const { customerId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID.",
      });
    }

    const customer = await User.findOneAndUpdate(
      {
        _id: customerId,
        role: "customer",
        isDeleted: { $ne: true },
      },
      {
        $set: {
          isDeleted: true,
          status: "Inactive",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("_id fullName");

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Customer deleted successfully.",
      customerId: customer._id,
    });
  } catch (error) {
    console.error("Delete customer error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete customer.",
    });
  }
};