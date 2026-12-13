import type { Metadata } from 'next';
import { ShortenUrlForm } from './components/shorten-url/shorten-url-form';

export const metadata: Metadata = {
	alternates: {
		canonical: '/',
	},
};

export default function HomePage() {
	return (
		<main className='space-y-16'>
			<section id='shorten' className='mx-auto flex max-w-4xl flex-col items-center pt-8 text-center md:pt-14'>
				<h1 className='text-5xl leading-tight font-extrabold md:text-7xl'>
					Long URLs? <span className='text-glow'>Cut it down.</span>
				</h1>
				<p className='text-muted mt-6 max-w-2xl text-lg'>
					Transform unwieldy links into clean, trackable short URLs. Monitor performance with built-in analytics.
				</p>
				<div className='mt-10 w-full max-w-3xl'>
					<ShortenUrlForm />
				</div>
			</section>

			<section id='faq' className='mx-auto max-w-4xl'>
				<h2 className='mb-8 text-center text-4xl font-bold'>Why CutItDown?</h2>
				<div className='grid gap-4 md:grid-cols-3'>
					<div className='surface rounded-2xl p-6'>
						<h3 className='mb-2 text-xl font-semibold'>Instant Shortening</h3>
						<p className='text-muted text-sm'>Shorten any URL in milliseconds with a single click.</p>
					</div>
					<div className='surface rounded-2xl p-6'>
						<h3 className='mb-2 text-xl font-semibold'>Click Analytics</h3>
						<p className='text-muted text-sm'>Track clicks and activity directly from your account and stats page.</p>
					</div>
					<div className='surface rounded-2xl p-6'>
						<h3 className='mb-2 text-xl font-semibold'>Secure and Reliable</h3>
						<p className='text-muted text-sm'>Built with abuse protection, blocklists, and production-ready APIs.</p>
					</div>
				</div>
			</section>
		</main>
	);
}
