import axios from 'axios';

const API_BASE_URL = '/api';

export const checkApiHealth = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/health`, { timeout: 3000 });
    return response.data;
  } catch (error) {
    return { status: 'offline', error: error.message };
  }
};

export const analyzeDocument = async (file, docType = 'auto') => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('doc_type', docType);

  const response = await axios.post(`${API_BASE_URL}/analyze`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

export const getScanHistory = async () => {
  const response = await axios.get(`${API_BASE_URL}/history`);
  return response.data;
};
