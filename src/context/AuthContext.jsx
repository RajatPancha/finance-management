
import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const USERS_KEY = 'pft.users';
const SESSION_KEY = 'pft.currentUser';

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
      return [];
    }
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const userId = localStorage.getItem(SESSION_KEY);
      const savedUsers = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
      return savedUsers.find((user) => user.id === userId) || null;
    } catch {
      return null;
    }
  });

  const register = ({ name, email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = users.find(
      (user) => user.email === normalizedEmail
    );

    if (existingUser) {
      return { success: false, error: 'Email is already registered.' };
    }

    const newUser = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: normalizedEmail,
      password,
    };

    const updatedUsers = [...users, newUser];

    localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
    localStorage.setItem(SESSION_KEY, newUser.id);

    setUsers(updatedUsers);
    setCurrentUser(newUser);

    return { success: true };
  };

  const login = ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();

    const user = users.find(
      (item) =>
        item.email === normalizedEmail && item.password === password
    );

    if (!user) {
      return { success: false, error: 'Invalid email or password.' };
    }

    localStorage.setItem(SESSION_KEY, user.id);
    setCurrentUser(user);

    return { success: true };
  };

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ users, currentUser, register, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
