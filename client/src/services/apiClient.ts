import axios from "axios"
import { supabase } from "@/lib/supabase"

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api"

/**
 * Axios instance configured to automatically inject the Supabase JWT bearer token
 * into every request sent to our Express backend.
 */
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

// Request Interceptor: Automatically attach Supabase JWT Token
apiClient.interceptors.request.use(async (config) => {
  const { data: { session } } = await supabase.auth.getSession()
  
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`
  }

  return config
}, (error) => {
  return Promise.reject(error)
})

// Response Interceptor: Global Error Handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn("Unauthorized API call. Session may have expired.")
    }
    return Promise.reject(error)
  }
)
