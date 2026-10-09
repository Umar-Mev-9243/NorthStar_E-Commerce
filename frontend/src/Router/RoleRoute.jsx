import React from 'react'
import { useAuth } from '../context/AuthContext'
import Loader from '../AuthLayout/Loader';
import { Outlet, Navigate } from 'react-router';

const RoleRoute = ({allowedRoles}) => {
  
    const {user, loading} = useAuth();

    if(loading) return <Loader/>

    if(!user) return <Navigate to='/login' replace />;

    if(user?.role !== allowedRoles){

        if(user?.role === 'admin'){
            return <Navigate to={'/admin'} replace />;
        }
        
        return <Navigate to={'/dashboard'} replace />;
    }

    return <Outlet />

}

export default RoleRoute