import axios from 'axios';

export const baseAxios = axios.create({
  baseURL: 'https://base.com',
});

baseAxios.interceptors.request.use(
  config => {
    return config;
  },
  error => {
    return Promise.reject(error);
  },
);

baseAxios.interceptors.response.use(
  config => {
    return config;
  },
  error => {
    return Promise.reject(error);
  },
);
