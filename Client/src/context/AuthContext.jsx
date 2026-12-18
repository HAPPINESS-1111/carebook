import { createContext, useContext, useState, useEffect } from "react";
import { apiFetch } from "../api.js";


const AuthContext = createContext(null);


export function AuthProvider ({children}) {
    // stores the current signed in user, null means no user is signed in.
    const [user, setUser] = useState(null);

    // loading stays true while a saved token is being verified with the server.
    const [loading, setLoading] = useState(Boolean(localStorage.getItem('token')));

    // if a token exists, it ask the server for the matching user account.
    // invaild or expired tookens are removed; loading stops when validation ends.
    useEffect(() => {
        if (!localStorage.getItem('token')) return;
        apiFetch('/auth/me')
        .then((data) => setUser(data.user))
        .catch(() => localStorage.removeItem('token'))
        .finally(() => setLoading(false));
    }, []);

    // sends credentials or registration values to an authentication endpoint.
    // on success, saves the returned token and updates the cuurnt user.
    async function authenticate(path, values) {
        const data = await apiFetch (path, {method: "POST", body: values});
        localStorage.setItem('token', data.token);
        setUser(data.user);
        return data.user;
        }
    

    // wrap authenticate() with the login endpoint
    const login = (values) => authenticate('/auth/login', values);

    // wrap authenticate() with the registration endpoint.
    const register = (values) => authenticate('/auth/register', values);

    // Removes the saved token and clear the current user without calling the server.
    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{user, loading, login, register, logout}}>
            {children}
        </AuthContext.Provider>
    );
}
export const useAuth = () => useContext(AuthContext);