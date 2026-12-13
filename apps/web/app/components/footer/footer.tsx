'use client';

import Image from 'next/image';
import poweredByVercel from './powered-by-vercel.svg';

export function Footer() {

	const trackVercelClick = () => {
	};

	return (
		<footer className='mt-20 flex flex-col items-center gap-4 py-8 text-center'>
			<a className='surface rounded-xl px-3 py-2 transition hover:opacity-90' href='https://vercel.com/?utm_source=jonah-snider&utm_campaign=oss' onClick={trackVercelClick}>
				<Image src={poweredByVercel} alt='Powered by Vercel' height={32} />
			</a>
		</footer>
	);
}
