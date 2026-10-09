import nodemailer from 'nodemailer'
import { configDotenv } from 'dotenv';
configDotenv();

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: process.env.SMTP_SECURE === 'true',
    auth:{
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS_KEY,
    }

});

export const sendOtpEmail = async ({email, otp}) => {
    await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: email,
        subject: "NorthStar Password Reset OTP\n",
        text: `Your NorthStar password reset code is ${otp}. \nIt expires in 10 minutes.`
    })
}

