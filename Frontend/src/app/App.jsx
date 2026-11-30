import { RouterProvider } from "react-router"
import { router } from "./app.routes"
import { handleGetMe } from "../features/auth/hook/useAuth"
import { useEffect } from "react"


function App() {
  useEffect(() => {
    handleGetMe()
  }, [])

  return (
    <RouterProvider router={router} />
  )
}

export default App