import axios from "axios"

const fallbackApiUrl = import.meta.env.PROD ? "/api" : "http://localhost:8000"
const rawApiUrl = import.meta.env.VITE_API_URL || fallbackApiUrl

// one axios instance so the url and the login token are set in a single place
const api = axios.create({
  baseURL: rawApiUrl.replace(/\/+$/, ""),
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token")
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => {
    if (typeof res.data === "string" && res.data.trimStart().startsWith("<")) {
      return Promise.reject(new Error("API returned HTML instead of JSON. Check Vercel Root Directory (.) and /api deployment."))
    }
    return res
  },
  (error) => Promise.reject(error)
)

export const errMsg = (error) =>
  error.response?.data?.message ||
  (error.response?.status ? `Server error (${error.response.status}). Please try again.` : null) ||
  error.message ||
  "Something went wrong. Please try again."

export default api
