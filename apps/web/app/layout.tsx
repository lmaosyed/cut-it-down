import type { Metadata, Viewport } from 'next';
import { AuthProvider } from './components/auth/auth-context';
import { Footer } from './components/footer/footer';
import { Navbar } from './components/navbar';
import { TrpcProvider } from './components/trpc/trpc-provider';
import './globals.css';
import { metadataBase, siteDescription, siteName } from './shared-metadata';

export const metadata: Metadata = {
	metadataBase,
	title: {
		default: siteName,
		absolute: siteName,
		template: `%s | ${siteName}`,
	},
	description: siteDescription,
	openGraph: {
		type: 'website',
		siteName,
		title: siteName,
		description: siteDescription,
	},
};

export const viewport: Viewport = {
	colorScheme: 'dark',
};


export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<>

			<html lang='en'>
				<head>

				</head>
				<body className='font-sans'>
					<TrpcProvider>
						<AuthProvider>
							<div className='min-h-screen'>
								<Navbar />
								<div className='container mx-auto max-w-[1120px] px-5 pt-6 pb-12'>
									{children}
									<Footer />
								</div>
							</div>
						</AuthProvider>
					</TrpcProvider>


				</body>
			</html>
		</>
	);
}
