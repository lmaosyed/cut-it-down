'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from './auth/auth-context';
import { Logo } from './logo/logo';

type NavbarItem = {
	content: string;
	href: string;
};

const items: NavbarItem[] = [
	{
		content: 'Home',
		href: '/',
	},
	{
		content: 'Stats',
		href: '/stats',
	},
];

export function Navbar() {
	const router = useRouter();
	const { user, isReady, signOut } = useAuth();
	const displayName = user?.name.split(' ')[0] ?? 'Account';

	return (
		<nav className='surface sticky top-0 z-20 mt-2 mb-6 rounded-2xl px-4 py-3'>
			<div className='flex items-center justify-between gap-4'>
				<Link className='flex items-center gap-3 transition-opacity hover:opacity-80 active:opacity-60' href='/'>
					<div className='w-12'>
						<Logo />
					</div>
					<p className='text-xl font-bold'>CutItDown</p>
				</Link>

				<ul className='hidden items-center justify-end gap-4 md:flex'>
					{items.map((item) => {
						return (
							<li key={item.content}>
								<Link
									href={item.href}
									className='rounded-xl px-3 py-2 text-sm font-semibold text-slate-300 transition hover:bg-cyan-500/10 hover:text-cyan-200'
								>
									{item.content}
								</Link>
							</li>
						);
					})}
					{isReady && user ? (
						<>
							<li>
								<Link
									href='/account'
									className='rounded-xl px-3 py-2 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/10'
								>
									{displayName}
								</Link>
							</li>
							<li>
								<button
									type='button'
									className='rounded-xl px-3 py-2 text-sm font-semibold text-slate-300 transition hover:bg-cyan-500/10 hover:text-cyan-200'
									onClick={() => {
										signOut();
										router.push('/');
									}}
								>
									Log out
								</button>
							</li>
						</>
					) : (
						<>
							<li>
								<Link href='/login' className='rounded-xl px-3 py-2 text-sm font-semibold text-slate-300 transition hover:bg-cyan-500/10 hover:text-cyan-200'>
									Log in
								</Link>
							</li>
							<li>
								<Link href='/signup' className='pill-button inline-flex items-center px-4 py-2 text-sm'>
									Sign up
								</Link>
							</li>
						</>
					)}
				</ul>
			</div>
		</nav>
	);
}
