'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type AuthUser = {
	id: string;
	name: string;
	email: string;
	createdAt: string;
};

type AuthContextValue = {
	user: AuthUser | null;
	isReady: boolean;
	signIn: (email: string, password: string) => Promise<{ ok: true } | { ok: false; message: string }>;
	signUp: (name: string, email: string, password: string) => Promise<{ ok: true } | { ok: false; message: string }>;
	signOut: () => Promise<void>;
	changePassword: (
		currentPassword: string,
		newPassword: string,
	) => Promise<{ ok: true } | { ok: false; message: string }>;
	deleteAccount: () => Promise<void>;
	getAuthHeader: () => Record<string, string>;
};

type AuthSuccessResponse = {
	token: string;
	user: AuthUser;
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
const AUTH_TOKEN_STORAGE_KEY = 'cutitdown_auth_token';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function normalizeErrorMessage(error: unknown, fallback: string): string {
	if (error instanceof Error && error.message) {
		return error.message;
	}
	return fallback;
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
	const response = await fetch(url, init);
	const data = await response.json().catch(() => ({}));
	if (!response.ok) {
		const message =
			typeof data === 'object' && data !== null && 'message' in data && typeof data.message === 'string'
				? data.message
				: `Request failed (${response.status})`;
		throw new Error(message);
	}
	return data as T;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
	const [isReady, setIsReady] = useState(false);
	const [user, setUser] = useState<AuthUser | null>(null);
	const [token, setToken] = useState<string | null>(null);

	useEffect(() => {
		const storedToken = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
		if (!storedToken) {
			setIsReady(true);
			return;
		}

		setToken(storedToken);
		void fetchJson<AuthUser>(`${API_BASE}/auth/me`, {
			headers: {
				Authorization: `Bearer ${storedToken}`,
			},
		})
			.then((dbUser) => {
				setUser(dbUser);
			})
			.catch(() => {
				localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
				setToken(null);
				setUser(null);
			})
			.finally(() => {
				setIsReady(true);
			});
	}, []);

	const value = useMemo<AuthContextValue>(
		() => ({
			user,
			isReady,
			signIn: async (email, password) => {
				try {
					const data = await fetchJson<AuthSuccessResponse>(`${API_BASE}/auth/login`, {
						method: 'POST',
						headers: { 'Content-Type': 'application/json' },
						body: JSON.stringify({ email, password }),
					});
					localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, data.token);
					setToken(data.token);
					setUser(data.user);
					return { ok: true };
				} catch (error) {
					return { ok: false, message: normalizeErrorMessage(error, 'Login failed') };
				}
			},
			signUp: async (name, email, password) => {
				try {
					const data = await fetchJson<AuthSuccessResponse>(`${API_BASE}/auth/signup`, {
						method: 'POST',
						headers: { 'Content-Type': 'application/json' },
						body: JSON.stringify({ name, email, password }),
					});
					localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, data.token);
					setToken(data.token);
					setUser(data.user);
					return { ok: true };
				} catch (error) {
					return { ok: false, message: normalizeErrorMessage(error, 'Signup failed') };
				}
			},
			signOut: async () => {
				try {
					if (token) {
						await fetch(`${API_BASE}/auth/logout`, {
							method: 'POST',
							headers: { Authorization: `Bearer ${token}` },
						});
					}
				} finally {
					localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
					setToken(null);
					setUser(null);
				}
			},
			changePassword: async (currentPassword, newPassword) => {
				try {
					if (!token) {
						return { ok: false, message: 'You must be logged in.' };
					}
					const response = await fetch(`${API_BASE}/auth/change-password`, {
						method: 'POST',
						headers: {
							'Content-Type': 'application/json',
							Authorization: `Bearer ${token}`,
						},
						body: JSON.stringify({ currentPassword, newPassword }),
					});
					if (!response.ok) {
						const data = await response.json().catch(() => ({}));
						const message =
							typeof data === 'object' && data !== null && 'message' in data && typeof data.message === 'string'
								? data.message
								: 'Could not change password.';
						return { ok: false, message };
					}
					return { ok: true };
				} catch (error) {
					return { ok: false, message: normalizeErrorMessage(error, 'Could not change password.') };
				}
			},
			deleteAccount: async () => {
				try {
					if (token) {
						await fetch(`${API_BASE}/auth/me`, {
							method: 'DELETE',
							headers: { Authorization: `Bearer ${token}` },
						});
					}
				} finally {
					localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
					setToken(null);
					setUser(null);
				}
			},
			getAuthHeader: (): Record<string, string> => (token ? { Authorization: `Bearer ${token}` } : {}),
		}),
		[token, user, isReady],
	);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error('useAuth must be used inside AuthProvider');
	}
	return context;
}
