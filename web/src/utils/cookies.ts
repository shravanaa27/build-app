import Cookies from 'js-cookie';

const COOKIE_OPTIONS = {
  expires: 7, // 7 days
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
};

export const setCookie = (name: string, value: string): void => {
  Cookies.set(name, value, COOKIE_OPTIONS);
};

export const getCookie = (name: string): string | undefined => {
  return Cookies.get(name);
};

export const removeCookie = (name: string): void => {
  Cookies.remove(name);
};

export const setAuthToken = (token: string): void => {
  setCookie('auth_token', token);
};

export const getAuthToken = (): string | undefined => {
  return getCookie('auth_token');
};

export const removeAuthToken = (): void => {
  removeCookie('auth_token');
};

export const setUser = (user: any): void => {
  setCookie('user', JSON.stringify(user));
};

export const getUser = (): any => {
  const userCookie = getCookie('user');
  if (!userCookie) return null;
  
  try {
    return JSON.parse(userCookie);
  } catch {
    return null;
  }
};

export const removeUser = (): void => {
  removeCookie('user');
};