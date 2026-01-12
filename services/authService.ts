
import { User } from "../types";

// In a real app, this would use Firebase Auth.
// We're using localStorage to simulate a persistent user session for the demo.
const AUTH_KEY = 'placement_ready_user';

export const authService = {
  getCurrentUser: (): User | null => {
    const data = localStorage.getItem(AUTH_KEY);
    return data ? JSON.parse(data) : null;
  },

  signIn: async (email: string, password: string): Promise<User> => {
    // Simulated delay
    await new Promise(r => setTimeout(r, 800));
    const user = { uid: 'mock-uid-123', email, displayName: email.split('@')[0] };
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    return user;
  },

  signUp: async (email: string, password: string): Promise<User> => {
    await new Promise(r => setTimeout(r, 1000));
    const user = { uid: 'mock-uid-123', email, displayName: email.split('@')[0] };
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    return user;
  },

  signOut: () => {
    localStorage.removeItem(AUTH_KEY);
  }
};
