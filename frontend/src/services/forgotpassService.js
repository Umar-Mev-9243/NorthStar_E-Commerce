import api from "../api/axios"


export const forgotPassword = async (email) => {
    const response = await api.post('auth/forgot-password', {email});
    return response?.data?.message;

}

export const verifyOtp = async (email, otp) => {
    const response = await api.post('/auth/verify-otp', {email, otp});
    return response?.data?.message;
}

export const ResetPasswordService = async(newPassword) => {
    const response = await api.patch('/auth/reset-password', {newPassword});
    return response?.data?.message;
}