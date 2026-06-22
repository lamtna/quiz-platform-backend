const { uploadToCloudinary } = require('../config/cloudinary');
const ApiError = require('../utils/ApiError');

const FOLDER_MAP = {
  'image/jpeg': 'images',
  'image/png': 'images',
  'image/webp': 'images',
  'audio/mpeg': 'audio',
  'audio/wav': 'audio',
  'audio/mp3': 'audio',
  'video/mp4': 'videos',
};

const uploadFile = async (file) => {
  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    throw new ApiError(503, 'Media upload is not configured. Please set Cloudinary environment variables.');
  }

  const folder = FOLDER_MAP[file.mimetype] || 'misc';
  const result = await uploadToCloudinary(file.buffer, { folder: `quiz-platform/${folder}` });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    resourceType: result.resource_type,
    format: result.format,
    size: result.bytes,
  };
};

module.exports = { uploadFile };
