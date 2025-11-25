import jwt from 'jsonwebtoken';
import { IUser } from '../models/User';

const generateToken = (user: IUser) => {
    return jwt.sign(
        { 
            id: user._id,
            email: user.email,
            role: user.role 
        },
        process.env.JWT_SECRET || 'your-default-secret',
        {
            expiresIn: '30d'
        }
    );
};

export { generateToken };