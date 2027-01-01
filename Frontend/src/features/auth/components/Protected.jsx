import React from 'react'
import { Navigate } from 'react-router'
import { useAuthStore } from '../auth.store'


const Protected = ({ children, guest }) => {
    const user = useAuthStore((state) => state.user)
    const loading = useAuthStore((state) => state.loading)

    if (loading) {
        return <div>Loading...</div>
    }

   if (!user) {
  if (guest) return guest;
  return <Navigate to="/login" replace />;
}


    return children
}

export default Protected