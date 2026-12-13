'use client';

import Link from 'next/link';
import { H1 } from '../components/headings/h1';
import { useAuth } from '../components/auth/auth-context';
import { UrlStats } from '../components/url-stats/url-stats';

export function StatsClient() {
	const { user, isReady } = useAuth();

	if (!isReady) {
		return (
			<section className='mx-auto flex w-full max-w-5xl justify-center'>
				<div className='surface w-full rounded-2xl p-8 text-center text-slate-300'>Loading...</div>
			</section>
		);
	}

	if (!user) {
		return (
			<section className='mx-auto flex w-full max-w-5xl justify-center'>
				<div className='surface w-full rounded-2xl p-8 text-center'>
					<h2 className='text-3xl font-bold'>Login required</h2>
					<p className='text-muted mt-3'>You need to log in before you can track stats.</p>
					<div className='mt-6 flex items-center justify-center gap-3'>
						<Link href='/login' className='pill-button px-5 py-2.5 text-sm'>
							Log in
						</Link>
						<Link href='/signup' className='surface rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-200'>
							Sign up
						</Link>
					</div>
				</div>
			</section>
		);
	}

	return (
		<section id='stats' className='mx-auto flex w-full max-w-5xl justify-center'>
			<div className='flex w-full flex-col items-center justify-center gap-8 md:gap-10'>
				<div className='text-center'>
					<H1>Stats</H1>
					<p className='text-muted'>Inspect visits and activity for any short URL.</p>
				</div>

				<div className='surface w-full rounded-2xl p-6 md:p-8'>
					<UrlStats />
				</div>
			</div>
		</section>
	);
}
