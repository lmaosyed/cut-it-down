'use client';

import { ArrowPathIcon, CheckIcon } from '@heroicons/react/20/solid';
import clsx from 'clsx';
import { type ChangeEvent, type FormEvent, useEffect, useState } from 'react';
import { useAuth } from '../auth/auth-context';
import * as motion from '../../motion';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export function ShortenUrlForm() {
	const { user, getAuthHeader } = useAuth();
	const [longUrl, setLongUrl] = useState('');
	const [customAlias, setCustomAlias] = useState('');
	const [finishedAt, setFinishedAt] = useState<number | undefined>(undefined);
	const [result, setResult] = useState<string | undefined>(undefined);
	const [copied, setCopied] = useState(false);
	const [isPending, setIsPending] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | undefined>(undefined);
	const [aliasUnavailableToast, setAliasUnavailableToast] = useState(false);

	const shortenedUrl = result;
	const isError = errorMessage !== undefined;
	const justSucceeded = Boolean(shortenedUrl) && !isPending && !isError && Date.now() - (finishedAt ?? 0) < 1.5e3;
	const usernameSlug = user?.name
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
	const aliasSlug = customAlias
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9-]+/g, '-')
		.replace(/-+/g, '-')
		.replace(/^-+|-+$/g, '');
	const prefixedAlias = aliasSlug && usernameSlug ? `${usernameSlug}-${aliasSlug}` : '';

	useEffect(() => {
		if (finishedAt) {
			const timer = setTimeout(() => {
				setFinishedAt(undefined);
			}, 1.5e3);

			return () => clearTimeout(timer);
		}
	}, [finishedAt]);

	const handleSubmit = (event: FormEvent) => {
		event.preventDefault();


		setFinishedAt(undefined);
		setIsPending(true);
		setErrorMessage(undefined);
		setResult(undefined);
		setCopied(false);

		if (customAlias.trim() && !user) {
			setErrorMessage('Log in to use custom alias.');
			setIsPending(false);
			return;
		}

		if (customAlias.trim() && (!usernameSlug || !aliasSlug)) {
			setErrorMessage('Custom alias can only use letters, numbers, and dashes.');
			setIsPending(false);
			return;
		}

		void fetch(new URL('/', API_URL), {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				...getAuthHeader(),
			},
			body: JSON.stringify({
				url: longUrl,
				customAlias: prefixedAlias || undefined,
			}),
		})
			.then(async (response) => {
				const data: { url?: string; message?: string } = await response
					.json()
					.catch(() => ({ message: response.statusText }));

				if (!response.ok || !data.url) {
					throw new Error(data.message ?? 'Failed to shorten URL');
				}

				setResult(data.url);
				setFinishedAt(Date.now());
			})
			.catch((error: unknown) => {
				const message = error instanceof Error ? error.message : 'Failed to shorten URL';
				if (message.toLowerCase().includes('already taken') || message.toLowerCase().includes('alias')) {
					setAliasUnavailableToast(true);
					setTimeout(() => setAliasUnavailableToast(false), 3000);
					return;
				}
				if (
					message.toLowerCase().includes('failed to fetch') ||
					message.toLowerCase().includes('networkerror') ||
					message.toLowerCase().includes('fetch')
				) {
					setErrorMessage('API server is not reachable at http://localhost:3001. Start the API service and retry.');
					return;
				}
				setErrorMessage(message);
			})
			.finally(() => {
				setIsPending(false);
			});
	};

	const copy = async (): Promise<void> => {
		if (shortenedUrl) {
			try {
				await navigator.clipboard.writeText(shortenedUrl);
				setCopied(true);
			} catch {
				// Ignore errors
			}
		}
	};

	const onChange = (event: ChangeEvent<HTMLInputElement>) => {
		setLongUrl(event.target.value);
	};

	return (
		<>
			{aliasUnavailableToast && (
				<div className='surface fixed top-20 right-4 z-50 rounded-xl border-red-500/40 px-4 py-3 text-sm text-red-200 shadow-lg'>
					Alias unavailable
				</div>
			)}
			<form className='surface flex h-14 w-full rounded-2xl' onSubmit={handleSubmit}>
				<input
					className='h-full w-full rounded-l-2xl bg-transparent p-4 text-slate-100 outline-hidden placeholder:text-slate-500'
					placeholder='Paste your long URL here...'
					type='url'
					name='url'
					value={longUrl}
					onChange={onChange}
					required={true}
					// biome-ignore lint/a11y/noAutofocus: Autofocus is essential here
					autoFocus={true}
				/>
				<motion.button
					className={clsx('flex h-full min-w-max items-center justify-center rounded-r p-4 transition-colors', {
						'pill-button': !(justSucceeded || isError),
						'bg-emerald-400 text-slate-900 font-bold': justSucceeded,
						'bg-red-500 text-white': isError,
					})}
					disabled={isPending}
					type='submit'
					layout={true}
				>
					{isPending && <ArrowPathIcon className='h-6 w-6 animate-spin opacity-50' />}
					{!(isPending || justSucceeded || isError) && 'Shorten'}
					{isError && errorMessage}
					{justSucceeded && <CheckIcon className='h-6 w-6' />}
				</motion.button>
			</form>

			<div className='mt-3 grid grid-cols-1 gap-2 text-left'>
				<input
					className='surface rounded-xl p-2 text-sm placeholder:text-slate-500'
					type='text'
					placeholder='Custom alias (optional, e.g. yt)'
					value={customAlias}
					onChange={(event) => setCustomAlias(event.target.value)}
				/>
				{customAlias.trim() ? (
					<p className='text-muted px-1 text-xs'>
						{user
							? `Alias will be created as: ${prefixedAlias || '(invalid alias)'}`
							: 'Log in to use custom alias.'}
					</p>
				) : null}
			</div>

			<div className='pt-4 text-center'>
				{shortenedUrl && !isPending ? (
					<div className='flex items-center justify-center gap-3'>
						<button type='button' className='pill-button px-5 py-2 text-sm' onClick={copy}>
							Copy to clipboard
						</button>
						{copied && <span className='text-sm text-emerald-300'>Copied</span>}
					</div>
				) : (
					// Used to prevent layout shift when hiding the button
					<div className='h-6' />
				)}
			</div>
		</>
	);
}
