import { useCallback, useEffect, useMemo, useState } from "react";
import { loginService, logOutservice, registerService, AuthMe } from "../services/authService.js";
import { setAccessToken } from "../services/tokenService.js";
import api from "../api/axios.js";
import { Authcontext } from "./AuthContextValue.js";

function serviceError(error, fallbackMessage) {
  const message = error?.response?.data?.message || fallbackMessage;
  return new Error(message, { cause: error });
}

export function AuthcontextProvider({ children }) {
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState();
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const login = useCallback(async (email, password, rememberMe) => {
    try {
      const data = await loginService(email, password, rememberMe);
      setUser(data.user);
      setAccessToken(data.token);
      return data;
    } catch (caughtError) {
      setUser(null);
      throw serviceError(caughtError, "Login failed!");
    }
  }, []);

  const register = useCallback(async (fullName, email, password) => {
    setLoading(true);
    try {
      const data = await registerService(fullName, email, password);
      setUser(data.user);
      setAccessToken(data.token);
      return data;
    } catch (caughtError) {
      setUser(null);
      throw serviceError(caughtError, "Registration failed");
    } finally {
      setLoading(false);
    }
  }, []);

  const getNewSignupUser = useCallback(async () => {
    try {
      const response = await api.get("/auth/new-signup-user");
      return response.data.users;
    } catch (caughtError) {
      console.error("Error fetching new signup users:", caughtError);
      throw serviceError(caughtError, "Failed to fetch new signup users");
    }
  }, []);

  const logOut = useCallback(async () => {
    try {
      await logOutservice();
    } finally {
      setUser(null);
      setAccessToken(null);
    }
  }, []);

  const deleteCustomer = useCallback(async (customerId) => {
    try {
      const response = await api.delete(`/auth/customer/${customerId}`);
      return response.data;
    } catch (caughtError) {
      throw serviceError(caughtError, "Failed to delete customer.");
    }
  }, []);

  const getAllCustomers = useCallback(async () => {
    try {
      const response = await api.get("/auth/customer");
      return response?.data?.customers;
    } catch (caughtError) {
      throw serviceError(caughtError, "Cannot get customers");
    }
  }, []);

  const CreateProduct = useCallback(async (payload) => {
    try {
      const response = await api.post("/products/create-product", payload);
      return response?.data?.message;
    } catch (caughtError) {
      console.error("Product creation error:", caughtError);
      throw serviceError(caughtError, "Products: something went wrong");
    }
  }, []);

  const UpdateProduct = useCallback(async (productId, payload) => {
    try {
      const response = await api.patch(`/products/update-product/${productId}`, payload);
      return response.data;
    } catch (caughtError) {
      throw serviceError(caughtError, "Failed to update product");
    }
  }, []);

  const getAllProducts = useCallback(async () => {
    try {
      const response = await api.get("/products/allproducts");
      return response?.data?.AllProducts;
    } catch (caughtError) {
      throw serviceError(caughtError, "Cannot get products");
    }
  }, []);

  const DeleteProduct = useCallback(async (productId) => {
    try {
      const response = await api.delete(`/products/delete-product/${productId}`);
      return response?.data;
    } catch (caughtError) {
      throw serviceError(caughtError, "Failed to delete product");
    }
  }, []);

  const createPaymentOrder = useCallback(async ({ items, address }) => {
    const paymentOrder = await api.post("/payment/create-order", { items, address });
    return paymentOrder?.data;
  }, []);

  const verifyPayment = useCallback(async (response) => {
    const successMessage = await api.post("/payment/verify-payment", response);
    return successMessage?.data;
  }, []);

  const getAllOrders = useCallback(async () => {
    const response = await api.get("/orders/my-orders");
    return response?.data;
  }, []);

  const deleteOrder = useCallback(async (orderId) => {
    const response = await api.delete(`/orders/${orderId}`);
    return response.data;
  }, []);

  const getAllOrdersForAdmin = useCallback(async () => {
    const response = await api.get("/orders/admin-orders");
    return response?.data;
  }, []);

  const deleteAdminOrder = useCallback(async (orderId) => {
    try {
      const response = await api.delete(`/orders/admin/${orderId}`);
      return response.data;
    } catch (caughtError) {
      throw serviceError(caughtError, "Failed to remove order.");
    }
  }, []);

  useEffect(() => {
    let isCurrent = true;

    const checkAuth = async () => {
      try {
        setLoading(true);
        const data = await AuthMe();
        if (isCurrent) setUser(data.user);
      } catch (caughtError) {
        if (isCurrent) setUser(null);
        if (caughtError?.response?.status !== 401) {
          console.error("Authme error", caughtError);
        }
      } finally {
        if (isCurrent) setLoading(false);
      }
    };

    checkAuth();
    return () => {
      isCurrent = false;
    };
  }, []);

  const value = useMemo(() => ({
    message,
    setMessage,
    error,
    setError,
    user,
    setUser,
    login,
    register,
    loading,
    setLoading,
    logOut,
    getNewSignupUser,
    deleteCustomer,
    CreateProduct,
    getAllProducts,
    getAllCustomers,
    UpdateProduct,
    DeleteProduct,
    createPaymentOrder,
    verifyPayment,
    getAllOrders,
    deleteOrder,
    getAllOrdersForAdmin,
    deleteAdminOrder,
  }), [
    message,
    error,
    user,
    login,
    register,
    loading,
    logOut,
    getNewSignupUser,
    deleteCustomer,
    CreateProduct,
    getAllProducts,
    getAllCustomers,
    UpdateProduct,
    DeleteProduct,
    createPaymentOrder,
    verifyPayment,
    getAllOrders,
    deleteOrder,
    getAllOrdersForAdmin,
    deleteAdminOrder,
  ]);

  return (
    <Authcontext.Provider value={value}>
      {children}
    </Authcontext.Provider>
  );
}
