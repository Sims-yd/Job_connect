import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

export const uploadFile = async (file: Express.Multer.File) => {
    try {
        const result = await cloudinary.uploader.upload(file.path, {
            folder: 'job_connect/resumes',
            resource_type: 'raw'
        });
        return result.secure_url;
    } catch (error) {
        throw new Error('Failed to upload file');
    }
};

export default cloudinary;