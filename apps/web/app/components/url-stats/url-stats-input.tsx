'use client';

import { ArrowPathIcon, ExclamationCircleIcon } from '@heroicons/react/20/solid';
import clsx from 'clsx';
import { useEffect, useState } from 'react';

type Props = {
	setShortUrl: (shortUrl: string) => void;
	isLoading: boolean;
	error: string | undefined;
};

function isValidUrl(value: string): boolean {
	if (value.trim() === '') {
		return true;
	}

	try {
		const parsed = new URL(value);
		return Boolean(parsed.hostname);
	} catch {
		return false;
	}
}

export function UrlStatsInput({ setShortUrl, isLoading, error }: Props) {
	const [shortUrl, setShortUrlLocal] = useState('');

	const valid = isValidUrl(shortUrl);

	const onChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		setShortUrlLocal(event.target.value);
	};

	useEffect(() => {
		if (valid) {
			setShortUrl(shortUrl);
		}
	}, [shortUrl, valid, setShortUrl]);

	return (
		<div
			className={clsx('surface flex h-14 w-full rounded-2xl transition', {
				'border-red-500': !valid,
			})}
		>
			<input
				className='h-full w-full rounded-l-2xl bg-transparent p-4 text-slate-100 outline-hidden placeholder:text-slate-500'
				placeholder='Enter your shortened URL'
				type='url'
				name='url'
				value={shortUrl}
				onChange={onChange}
				required={true}
				// biome-ignore lint/a11y/noAutofocus: Autofocus is essential here
				autoFocus={true}
			/>
			<div
				className={clsx('flex h-full min-w-max items-center rounded-r-2xl p-4 transition-colors', {
					'bg-red-500 text-white': Boolean(valid && error),
				})}
			>
				{valid && isLoading && <ArrowPathIcon className='h-6 w-6 animate-spin text-cyan-300' />}
				{valid && error && (
					<p className='align-middle text-sm'>
						<ExclamationCircleIcon className='mr-2 inline h-6 w-6' />
						{error}
					</p>
				)}
			</div>
		</div>
	);
}
