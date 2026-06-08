import axios from 'axios'
import AsyncStorage from '@react-native-async-storage/async-storage'

// ── Change this to your backend IP when running on a physical device ──
// For Expo Go on the same Wi-Fi: use your machine's local IP (e.g. 192.168.1.13)
// For Android Emulator: use 10.0.2.2
// For production: use your hosted API URL
export const API_URL = 'http://192.168.1.25:5000'
export const SOCKET_URL = API_URL

const api = axios.create({ baseURL: API_URL, timeout: 15000 })

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (__DEV__) {
      console.warn('[API Error]', error?.config?.url, error?.response?.status, error?.response?.data?.message)
    }
    return Promise.reject(error)
  }
)

export default api