import { createContext, useState, useEffect } from 'react'
import { getCurrentUser } from '../api/authAPI'

export const AuthContext = createContext()

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let isMounted = true

        const syncUser = async () => {
            const storedUser = localStorage.getItem('exitwx_user')
            if (!storedUser) {
                if (isMounted) setLoading(false)
                return
            }

            let parsedUser = null
            try {
                parsedUser = JSON.parse(storedUser)
                if (isMounted) setUser(parsedUser)
            } catch (err) {
                console.error('Failed to parse stored user:', err)
                localStorage.removeItem('exitwx_user')
                if (isMounted) setLoading(false)
                return
            }

            const userId = parsedUser?.id || parsedUser?._id
            if (!userId) {
                if (isMounted) setLoading(false)
                return
            }

            try {
                const freshUser = await getCurrentUser(userId)
                if (!isMounted) return
                setUser(freshUser)
                localStorage.setItem('exitwx_user', JSON.stringify(freshUser))
            } catch (err) {
                if (!isMounted) return
                if (err.status === 404) {
                    setUser(null)
                    localStorage.removeItem('exitwx_user')
                } else {
                    console.error('Failed to refresh user:', err)
                }
            } finally {
                if (isMounted) setLoading(false)
            }
        }

        syncUser()

        return () => {
            isMounted = false
        }
    }, [])

    const login = (userData) => {
        setUser(userData)
        localStorage.setItem('exitwx_user', JSON.stringify(userData))
    }

    const logout = () => {
        setUser(null)
        localStorage.removeItem('exitwx_user')
    }

    return (
        <AuthContext.Provider value={{ user, setUser, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    )
}