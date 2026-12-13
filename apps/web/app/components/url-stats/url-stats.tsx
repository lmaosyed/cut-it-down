'use client';

import { Suspense, useEffect, useState } from 'react';

import { trpc } from '@/app/trpc';
import { UrlStatsChart } from './url-stats-chart';
import { UrlStatsInput } from './url-stats-input';

function extractShort(url: string): string | undefined {
	try {
		return decodeURIComponent(new URL(url).pathname).slice(1);
	} catch {
		return undefined;
	}
}

export function UrlStats() {
	const [url, setUrl] = useState('');
	const short = extractShort(url);

	const hasInput = url.trim().length > 0;
	const stats = trpc.urlStats.getShortUrlStats.useQuery(short, { enabled: hasInput && Boolean(short) });

	// biome-ignore lint/correctness/useExhaustiveDependencies: Intentional
	useEffect(() => {
		if (stats.isSuccess) {
		}
	}, [stats.isSuccess, short]);

	return (
		<div className='w-full space-y-8'>
			<UrlStatsInput
				error={hasInput && short && stats.data === null ? 'URL not found' : stats.error?.message}
				isLoading={stats.isPending}
				setShortUrl={setUrl}
			/>

			{!hasInput ? (
				<div className='surface flex h-64 w-full flex-col items-center justify-center gap-2 rounded-2xl text-center'>
					<p className='text-5xl'>[ ^_^ ]</p>
					<p className='text-lg font-semibold'>Enter your shortened URL</p>
					<p className='text-muted text-sm'>Paste a shortened URL to view its stats.</p>
				</div>
			) : (
				<div className='h-48 min-h-max w-full max-lg:h-72 lg:h-96'>
					<Suspense
						fallback={
							// Prevent layout shift
							<div className='h-full w-full' />
						}
					>
						<UrlStatsChart stats={stats.data ?? undefined} />
					</Suspense>
				</div>
			)}
		</div>
	);
}
