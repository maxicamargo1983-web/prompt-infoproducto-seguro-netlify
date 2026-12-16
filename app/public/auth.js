import { oauthLogin, handleAuthCallback, getUser, logout } from '@netlify/identity';
export { oauthLogin, handleAuthCallback, getUser, logout };
export const isBuyer = (user) => !!user && Array.isArray(user.roles) && user.roles.includes('buyer');
