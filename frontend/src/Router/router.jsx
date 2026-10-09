import {createBrowserRouter, RouterProvider} from "react-router";
import App from "../App.jsx";

import Login from "../AuthLayout/Login.jsx";
import Register from "../AuthLayout/Register.jsx";
import ForgotPassword from "../Application/ForgetPassword Pages/ForgotPassword.jsx";
import VerifyOtp from "../Application/ForgetPassword Pages/VerifyOtp.jsx";
import ResetPassword from "../Application/ForgetPassword Pages/ResetPassword.jsx";

import CustomerDashboard from "../Application/CustomerComponent/CustomerDashboard.jsx";
import AdminDashboard from "../Application/AdminComponent/AdminDashboard.jsx";

import RoleRoute from "./RoleRoute.jsx";
import AddProduct from "../Application/AdminComponent/AddProductPage/AddProduct.jsx";
import EditProduct from "../Application/AdminComponent/EditProductPage.jsx";

const router = createBrowserRouter([
    {
        path: "/",
        element: <App />,
        children: [
            {
                index: true,
                element: <Login />
            },
            {
                path: "login",
                element: <Login />
            },
            {
                path: "register",
                element: <Register />
            },
            {
                path: "forgot-password",
                element: <ForgotPassword />
            },
            {
                path: "verify-otp",
                element: <VerifyOtp />
            },
            {
                path: "reset-password",
                element: <ResetPassword />
            },

            //customer
            {
                path: "dashboard",
                element: <RoleRoute allowedRoles='customer'/>,
                children:[
                    {
                        index:true,
                        element: <CustomerDashboard/>
                    }

                ]
            },

            //admin
            {
                path: "admin",
                element: <RoleRoute allowedRoles='admin' />,
                children:[
                    {
                        index: true,
                        element:<AdminDashboard/>
                    }
                ]
            },
            {
                path: 'addproduct',
                element: <RoleRoute allowedRoles='admin' />,
                children:[
                    {
                        index:true,
                        element: <AddProduct/>
                    }
                ]
            },
            {
                path: 'edit-product/:id',
                element: <RoleRoute allowedRoles='admin' />,
                children: [
                    {
                        index: true,
                       element: <EditProduct />
                    }
                ]
            }
        ]
        
    },
    
    
]);

export default function Router() {
    return (
        <RouterProvider router={router} />
    )
}