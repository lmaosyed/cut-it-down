'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LockClosedIcon, EnvelopeIcon, UserIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import { useAuth } from '../components/auth/auth-context';

export default function SignUpPage() {
	const router = useRouter();
	const { signUp } = useAuth();
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [error, setError] = useState<string | null>(null);

	return (
		<main className='flex min-h-[74vh] items-center justify-center'>
			<section className='surface w-full max-w-xl rounded-3xl p-6 sm:p-8'>
				<div className='mx-auto mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-300 shadow-[0_0_22px_rgba(53,212,232,0.35)]'>
					✂
				</div>
				<h1 className='text-center text-4xl font-bold'>Create your account</h1>
				<p className='text-muted mt-3 text-center'>Start shortening URLs for free.</p>

				<form
					className='mt-8 space-y-4'
					onSubmit={async (event) => {
						event.preventDefault();
						const result = await signUp(name, email, password);
						if (!result.ok) {
							setError(result.message);
							return;
						}
						setError(null);
						router.push('/account');
					}}
				>
					<label className='surface flex items-center gap-3 rounded-xl px-4 py-3'>
						<UserIcon className='h-5 w-5 text-slate-500' />
						<input
							type='text'
							placeholder='Full name'
							className='w-full bg-transparent text-slate-100 outline-hidden placeholder:text-slate-500'
							value={name}
							onChange={(event) => setName(event.target.value)}
							required={true}
						/>
					</label>
					<label className='surface flex items-center gap-3 rounded-xl px-4 py-3'>
						<EnvelopeIcon className='h-5 w-5 text-slate-500' />
						<input
							type='email'
							placeholder='Email address'
							className='w-full bg-transparent text-slate-100 outline-hidden placeholder:text-slate-500'
							value={email}
							onChange={(event) => setEmail(event.target.value)}
							required={true}
						/>
					</label>
					<label className='surface flex items-center gap-3 rounded-xl px-4 py-3'>
						<LockClosedIcon className='h-5 w-5 text-slate-500' />
						<input
							type='password'
							placeholder='Password'
							className='w-full bg-transparent text-slate-100 outline-hidden placeholder:text-slate-500'
							value={password}
							onChange={(event) => setPassword(event.target.value)}
							required={true}
						/>
					</label>
					{error && <p className='text-sm text-red-300'>{error}</p>}
					<button type='submit' className='pill-button h-12 w-full text-lg'>
						Create account
					</button>
				</form>

				<div className='my-5 h-px bg-slate-800' />
				<button type='button' className='surface h-11 w-full rounded-xl text-sm font-semibold text-slate-200'>
					Continue with Google
				</button>
				<p className='text-muted mt-6 text-center text-sm'>
					Already have an account?{' '}
					<Link className='font-semibold text-cyan-300 hover:text-cyan-200' href='/login'>
						Sign in
					</Link>
				</p>
			</section>
		</main>
	);
}
