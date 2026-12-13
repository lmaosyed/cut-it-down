'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../components/auth/auth-context';

type LinkItem = {
	short: string;
	url: string;
	createdAt: string;
	expiresAt: string | null;
	deletedAt: string | null;
	blocked: boolean;
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export default function AccountPage() {
	const router = useRouter();
	const { user, isReady, changePassword, deleteAccount, getAuthHeader } = useAuth();
	const [currentPassword, setCurrentPassword] = useState('');
	const [newPassword, setNewPassword] = useState('');
	const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
	const [links, setLinks] = useState<LinkItem[]>([]);
	const [isLoadingLinks, setIsLoadingLinks] = useState(false);

	const refreshLinks = () => {
		if (!user) {
			setLinks([]);
			return;
		}
		setIsLoadingLinks(true);
		void fetch(`${API_BASE}/my/links`, {
			headers: getAuthHeader(),
		})
			.then(async (response) => {
				const data = await response.json().catch(() => []);
				if (!response.ok) {
					throw new Error('Could not load your links');
				}
				setLinks(data as LinkItem[]);
			})
			.catch(() => {
				setLinks([]);
			})
			.finally(() => {
				setIsLoadingLinks(false);
			});
	};

	const getShortPath = (item: LinkItem) => `/${item.short}`;
	const getAlias = (item: LinkItem) => item.short;

	const deleteLink = async (item: LinkItem) => {
		const confirmed = window.confirm(`Delete ${getShortPath(item)} ?`);
		if (!confirmed) {
			return;
		}
		await fetch(`${API_BASE}/my/links/${encodeURIComponent(item.short)}`, {
			method: 'DELETE',
			headers: getAuthHeader(),
		});
		refreshLinks();
	};

	useEffect(() => {
		if (!user) {
			setLinks([]);
			return;
		}
		refreshLinks();
	}, [user, getAuthHeader]);

	const normalLinks = useMemo(() => links.filter((item) => !item.short.includes('-')), [links]);
	const customAliasLinks = useMemo(() => links.filter((item) => item.short.includes('-')), [links]);

	if (!isReady) {
		return <main className='surface rounded-2xl p-6 text-center'>Loading...</main>;
	}

	if (!user) {
		return (
			<main className='surface rounded-2xl p-8 text-center'>
				<h1 className='text-3xl font-bold'>Account</h1>
				<p className='text-muted mt-3'>You need to log in to view account settings.</p>
				<div className='mt-6'>
					<Link href='/login' className='pill-button px-5 py-2.5 text-sm'>
						Log in
					</Link>
				</div>
			</main>
		);
	}

	return (
		<main className='mx-auto flex max-w-5xl flex-col gap-6'>
			<section className='surface rounded-2xl p-6'>
				<h1 className='text-3xl font-bold'>Account details</h1>
				<p className='text-muted mt-2'>Manage your profile and link history.</p>
				<div className='mt-5 grid gap-2 text-sm sm:grid-cols-2'>
					<p className='text-slate-300'>Name: {user.name}</p>
					<p className='text-slate-300'>Email: {user.email}</p>
					<p className='text-slate-400'>Created: {new Date(user.createdAt).toLocaleDateString()}</p>
				</div>
			</section>

			<section className='surface rounded-2xl p-6'>
				<h2 className='text-xl font-semibold'>Shortened links</h2>
				<p className='text-muted mt-2 text-sm'>Links you created while logged in.</p>
				<div className='mt-5 overflow-x-auto'>
					<table className='w-full min-w-[720px] text-left text-sm'>
						<thead className='border-b border-slate-800 text-xs tracking-widest text-slate-400 uppercase'>
							<tr>
								<th className='px-3 py-2'>Original URL</th>
								<th className='px-3 py-2'>Short path</th>
								<th className='px-3 py-2'>Created</th>
								<th className='px-3 py-2 text-right'>Actions</th>
							</tr>
						</thead>
						<tbody>
							{normalLinks.map((item) => (
								<tr key={item.short} className='border-b border-slate-900/70'>
									<td className='max-w-[360px] truncate px-3 py-3 text-slate-300'>{item.url}</td>
									<td className='px-3 py-3 font-mono text-cyan-300'>{getShortPath(item)}</td>
									<td className='px-3 py-3 text-slate-300'>{new Date(item.createdAt).toLocaleDateString()}</td>
									<td className='px-3 py-3 text-right'>
										<div className='flex justify-end gap-2'>
											<button
												type='button'
												className='rounded-lg border border-cyan-700/70 px-2 py-1 text-xs text-cyan-300 hover:bg-cyan-900/30'
												onClick={() => navigator.clipboard.writeText(`${window.location.origin}${getShortPath(item)}`)}
											>
												Copy
											</button>
											<a
												className='rounded-lg border border-slate-700 px-2 py-1 text-xs text-slate-200 hover:bg-slate-800/70'
												href={getShortPath(item)}
												target='_blank'
												rel='noreferrer'
											>
												Open
											</a>
											<button
												type='button'
												className='rounded-lg border border-red-700/70 px-2 py-1 text-xs text-red-300 hover:bg-red-900/30'
												onClick={() => void deleteLink(item)}
											>
												Delete
											</button>
										</div>
									</td>
								</tr>
							))}
							{!isLoadingLinks && normalLinks.length === 0 && (
								<tr>
									<td className='px-3 py-8 text-center text-slate-500' colSpan={4}>
										No non-alias links yet.
									</td>
								</tr>
							)}
							{isLoadingLinks && (
								<tr>
									<td className='px-3 py-8 text-center text-slate-500' colSpan={4}>
										Loading...
									</td>
								</tr>
							)}
						</tbody>
					</table>
				</div>
			</section>

			<section className='surface rounded-2xl p-6'>
				<h2 className='text-xl font-semibold'>Custom alias links</h2>
				<p className='text-muted mt-2 text-sm'>Your custom aliases with username prefix.</p>
				<div className='mt-5 overflow-x-auto'>
					<table className='w-full min-w-[720px] text-left text-sm'>
						<thead className='border-b border-slate-800 text-xs tracking-widest text-slate-400 uppercase'>
							<tr>
								<th className='px-3 py-2'>Alias</th>
								<th className='px-3 py-2'>Original URL</th>
								<th className='px-3 py-2'>Short path</th>
								<th className='px-3 py-2'>Created</th>
								<th className='px-3 py-2 text-right'>Actions</th>
							</tr>
						</thead>
						<tbody>
							{customAliasLinks.map((item) => (
								<tr key={item.short} className='border-b border-slate-900/70'>
									<td className='px-3 py-3 font-mono text-cyan-300'>{getAlias(item)}</td>
									<td className='max-w-[300px] truncate px-3 py-3 text-slate-300'>{item.url}</td>
									<td className='px-3 py-3 font-mono text-cyan-300'>{getShortPath(item)}</td>
									<td className='px-3 py-3 text-slate-300'>{new Date(item.createdAt).toLocaleDateString()}</td>
									<td className='px-3 py-3 text-right'>
										<div className='flex justify-end gap-2'>
											<button
												type='button'
												className='rounded-lg border border-cyan-700/70 px-2 py-1 text-xs text-cyan-300 hover:bg-cyan-900/30'
												onClick={() => navigator.clipboard.writeText(`${window.location.origin}${getShortPath(item)}`)}
											>
												Copy
											</button>
											<a
												className='rounded-lg border border-slate-700 px-2 py-1 text-xs text-slate-200 hover:bg-slate-800/70'
												href={getShortPath(item)}
												target='_blank'
												rel='noreferrer'
											>
												Open
											</a>
											<button
												type='button'
												className='rounded-lg border border-red-700/70 px-2 py-1 text-xs text-red-300 hover:bg-red-900/30'
												onClick={() => void deleteLink(item)}
											>
												Delete
											</button>
										</div>
									</td>
								</tr>
							))}
							{!isLoadingLinks && customAliasLinks.length === 0 && (
								<tr>
									<td className='px-3 py-8 text-center text-slate-500' colSpan={5}>
										No custom alias links yet.
									</td>
								</tr>
							)}
							{isLoadingLinks && (
								<tr>
									<td className='px-3 py-8 text-center text-slate-500' colSpan={5}>
										Loading...
									</td>
								</tr>
							)}
						</tbody>
					</table>
				</div>
			</section>

			<section className='surface rounded-2xl p-6'>
				<h2 className='text-xl font-semibold'>Change password</h2>
				<div className='mt-4 grid gap-3 md:grid-cols-3'>
					<input
						type='password'
						value={currentPassword}
						onChange={(event) => setCurrentPassword(event.target.value)}
						placeholder='Current password'
						className='surface rounded-xl px-3 py-2 text-sm placeholder:text-slate-500'
					/>
					<input
						type='password'
						value={newPassword}
						onChange={(event) => setNewPassword(event.target.value)}
						placeholder='New password'
						className='surface rounded-xl px-3 py-2 text-sm placeholder:text-slate-500'
					/>
					<button
						type='button'
						className='pill-button px-4 py-2 text-sm'
						onClick={async () => {
							const result = await changePassword(currentPassword, newPassword);
							setPasswordMessage(result.ok ? 'Password updated.' : result.message);
							if (result.ok) {
								setCurrentPassword('');
								setNewPassword('');
							}
						}}
					>
						Update password
					</button>
				</div>
				{passwordMessage && <p className='mt-3 text-sm text-slate-300'>{passwordMessage}</p>}
			</section>

			<section className='surface rounded-2xl p-6'>
				<h2 className='text-xl font-semibold text-red-300'>Danger zone</h2>
				<p className='text-muted mt-2 text-sm'>Deleting your account will remove your local login profile from this browser.</p>
				<button
					type='button'
					className='mt-4 rounded-xl border border-red-700/70 px-4 py-2 text-sm font-semibold text-red-300 hover:bg-red-900/30'
					onClick={() => {
						const confirmed = window.confirm('Delete your account? This action cannot be undone.');
						if (!confirmed) {
							return;
						}
						void deleteAccount();
						router.push('/');
					}}
				>
					Delete account
				</button>
			</section>
		</main>
	);
}
