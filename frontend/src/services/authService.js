import api from '../api/axios.js';   
import { setAccessToken } from './tokenService.js';

export const loginService = async (email, password, rememberMe) => {
    const response = await api.post('/auth/login', { email, password, rememberMe });
    return response.data;
};

export const AuthMe = async () => {
    const response = await api.get('/auth/me');
    return response.data;
};

export const registerService = async (fullName, email, password) => {
    const response = await api.post('/auth/register', { fullName, email, password });
    return response.data;
};

export const logOutservice = async () => {
    const response = await api.post('/auth/logout');
    setAccessToken(null);
    return response.data;

}