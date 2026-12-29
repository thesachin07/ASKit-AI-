import { RouterProvider } from "react-router"
import { router } from "./app.routes"
import { handleGetMe } from "../features/auth/hook/useAuth"
import { useEffect } from "react"
import { useTheme } from "../features/account/theme";

function App() {
   useTheme();

  useEffect(() => {
    handleGetMe()
  }, [])

  return (
    <RouterProvider router={router} />
  )
}

export default App