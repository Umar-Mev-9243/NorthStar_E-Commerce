import User from '../model/user.js';
import crypto from 'node:crypto'
import bcrypt from 'bcrypt'
import { sendOtpEmail } from '../services/EmailService.js';
import { generateResetToken } from '../services/AuthService.js';

export const HandleForgotPassword = async (req, res) => {
    const { email } = req.body;

    if(!email){
        return res.status(400).json({message: "email is required"})
    }

    const user = await User.findOne({email});

    if(!user) return res.status(401).json({message: "User not found with this email!"})

    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(otp, 10);

    user.Resetpassword = {
        otpHash,
        otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000) ,
        otpAttempts: 0
    }
    await user.save();

    await sendOtpEmail({
        email: user.email,
        otp,
    })
    
    return res.status(200).json({message: "If an account exists for this email, a verification code has been sent."})

}


export const HandleVerifyOTP = async (req, res) => {
    const {email, otp} = req.body;

    const user = await User.findOne({email});

    if(!user){
        return res.status(400).json({message: "Invalid OTP request!"});
    }

    const {otpHash, otpExpiresAt} = user.Resetpassword;
    if(!otpHash || !otpExpiresAt) return res.status(400).json({message: 'NO active OTP found!'})
    
    

    if(new Date() > otpExpiresAt){
        user.Resetpassword.otpAttempts += 1;
        await user.save();

        return res.status(400).json({message: 'OTP has expired!'})
    }

    const IsOtpValid = await bcrypt.compare(otp, otpHash);
    if(!IsOtpValid) {
        user.Resetpassword.otpAttempts += 1;
        await user.save();

        if(user.Resetpassword.otpAttempts >= 3){
            return res.status(429).json({
            message: 'Too many Attempts. Please make a new OTP Request!',
        });
    }

        return res.status(400).json({
            message: 'OTP entered is not valid!',
        });
    }

    const resettoken = generateResetToken(user);
    res.cookie('resetToken', resettoken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production"
            ? "none"
            : "lax",
        maxAge: 10 * 60 * 1000,
        path: '/api/auth/reset-password'
        }
    )

    return res.status(200).json({message: 'OTP verified!'})

}

export const HandleResetPassword = async (req, res) => {
    const {newPassword} = req.body;
    const {id} = req.resetUser;
    
    if(!newPassword || newPassword.length < 6) return res.status(400).json({message: "Password must be at least 6 characters!"})
        
    const NewhashedPassword = await bcrypt.hash(newPassword, 10);

    const updatedUser = await User.findByIdAndUpdate(
            {_id: id}, 
            {   $set: {
                    password: NewhashedPassword,
                    'Resetpassword.otpAttempts': 0
                    },
                $unset:{
                    'Resetpassword.otpHash': '',
                    'Resetpassword.otpExpiresAt': '', 
                    }
            }
    );
    if(!updatedUser) return res.status(401).json({message: 'your password is not updated!'});

    res.clearCookie('resetToken', {
        path: '/api/auth/reset-password'
    })
    
    return res.status(200).json({message: 'your password has reset successfully.'})
}