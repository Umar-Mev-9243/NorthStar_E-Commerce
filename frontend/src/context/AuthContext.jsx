import { useContext, createContext, useState } from "react";
import { loginService, logOutservice } from "../services/authService.js";
import { registerService } from "../services/authService.js";
import { AuthMe } from "../services/authService.js";
import { useEffect } from "react";
import { setAccessToken } from "../services/tokenService.js";
import api from "../api/axios.js"

export const Authcontext = createContext();

export const AuthcontextProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [message, setMessage] = useState();
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);

    const login = async (email, password, rememberMe) => {
        try {
            const data = await loginService(email, password, rememberMe);

            setUser(data.user);
            setAccessToken(data.token);

            return data;
        } catch (error) {
            setUser(null);

            throw new Error(
                error.response?.data?.message || "Login failed!"
            );
        }
    };

    const register = async (fullName, email, password) => {
        try {

            setLoading(true);
            const data = await registerService(fullName, email, password)
            setUser(data.user);
            setAccessToken(data.token);

            return data;

        } catch (error) {
            setUser(null);
            throw new Error(error.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false)
        }

    }

    const getNewSignupUser = async () => {
        try {
            const response = await api.get('/auth/new-signup-user');
            return response.data.users;

        } catch (error) {
            console.error("Error fetching new signup users:", error);
            throw new Error(error.response?.data?.message || 'Failed to fetch new signup users');
        }

    }

    const logOut = async () => {
        try {
            await logOutservice();

        } finally {
            setUser(null)
            setAccessToken(null);
        }

    }

    const deleteCustomer = async (customerId) => {
        try {
            const response = await api.delete(`/auth/customer/${customerId}`);

            return response.data;
        } catch (error) {
            throw new Error(
            error?.response?.data?.message ||
                "Failed to delete customer."
            );
        }
    };

    const getAllCustomers = async () => {
        try {
            const Customers = await api.get('/auth/customer')
            return Customers?.data?.customers;

        } catch (error) {
            console.log(error?.response?.message);
            throw new Error(error?.response?.message || 'Cannot get customers');
        }
    }

    const CreateProduct = async (payload) => {
        try {
            const response = await api.post('/products/create-product', payload)
            return response?.data?.message;

        } catch (error) {
            console.log("Product Error: ", error);
            throw new Error(error?.response?.data?.message || 'Produts: something went wrong');
        }
    };
    const UpdateProduct = async (productId, payload) => {
        try {
            const response = await api.patch(
                `products/update-product/${productId}`,
                payload
            );

            return response.data;
        } catch (error) {
            throw new Error(
                error?.response?.data?.message ||
                "Failed to update product"
            );
        }
    };

    const getAllProducts = async () => {
        try {
            const response = await api.get('/products/allproducts');
            return response?.data?.AllProducts;

        } catch (error) {
            throw new Error(error?.response?.data?.message || 'Cannot get products');
        }
    }

    const DeleteProduct = async (productId) => {
        try {
            const response = await api.delete(`/products/delete-product/${productId}`);
            return response?.data;
        } catch (error) {
            throw new Error(error?.response?.data?.message || 'Failed to delete product');
        }
    };

 

    const createPaymentOrder = async ({ items, address }) => {
        try {
            const paymentOrder = await api.post('/payment/create-order', { items, address });
            return paymentOrder?.data;
        } catch (error) {

            console.log(error?.response?.data?.message || 'order creation error.');
            throw error;
        }
    }

    const verifyPayment = async (response) => {
        try {
            const successMessage = await api.post('/payment/verify-payment', response);
            return successMessage?.data;
        } catch (error) {
            console.log(error?.response?.data?.message || 'payment verification failed.');
            throw error;

        }
    }

    const getAllOrders = async () => {
        try {
            const order = await api.get('/orders/my-orders');
            return order?.data;

        } catch (error) {
            console.error(error?.response?.data?.message || 'cannot get payment order.');
            throw error;
        }

    }

    const deleteOrder = async (orderId) => {
        try {
            const response = await api.delete(
                `/orders/${orderId}`
            );

            return response.data;
        } catch (error) {
            console.log(
                error?.response?.data?.message ||
                "Failed to delete order."
            );

            throw error;
        }
    };

    const getAllOrdersForAdmin = async () => {
        try {
            const order = await api.get('/orders/admin-orders');
            return order?.data;
        } catch (error) {
            console.error(error?.response?.data?.message || 'cannot get admin orders.');
            throw error;
        }
    };

    const deleteAdminOrder = async (orderId) => {
        try {
            const response = await api.delete(
            `/orders/admin/${orderId}`
            );

            return response.data;
        } catch (error) {
            throw new Error(
            error?.response?.data?.message ||
                "Failed to remove order."
            );
        }
    };

 

    useEffect(() => {
        const checkAuth = async () => {
            try {
                setLoading(true)

                const data = await AuthMe();
                setUser(data.user);

            } catch (error) {
                setUser(null);
                if (error.response?.status !== 401) {
                    console.error("Authme error", error);
                }

            } finally {
                setLoading(false)
            }
        };

        checkAuth();
    }, [])

    const value = {
        //Messages and errors
        message,
        setMessage,
        error,
        setError,
        //User and authentication
        user,
        setUser,
        login,
        register,
        loading,
        setLoading,
        logOut,
        getNewSignupUser,
        deleteCustomer,
        //Products
        CreateProduct,
        getAllProducts,
        getAllCustomers,
        UpdateProduct,
        DeleteProduct,
        //payment
        createPaymentOrder,
        verifyPayment,
        //orders
        getAllOrders,
        deleteOrder,
        getAllOrdersForAdmin,
        deleteAdminOrder,

    }
    return (
        <Authcontext.Provider value={value}>
            {children}
        </Authcontext.Provider>
    )
}

export const useAuth = () => {
    return useContext(Authcontext);
}

