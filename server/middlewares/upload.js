import { upload } from '../config/cloudinary.js';

export const uploadSingle = (fieldName) => upload.single(fieldName);

export const uploadMultiple = (fieldName, maxCount = 5) => upload.array(fieldName, maxCount);

export const uploadFields = (fields) => upload.fields(fields);
