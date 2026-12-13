import type { Metadata } from 'next';
import { metadataBase, siteName } from '../shared-metadata';
import { StatsClient } from './stats-client';

const description = "View usage statistics for URLs you've shortened with cutitdown.";
const title = 'Stats';

const canonical = '/stats';
export const metadata: Metadata = {
	metadataBase,
	title,
	description,
	alternates: {
		canonical,
	},
	openGraph: {
		siteName,
		title,
		url: canonical,
		description,
	},
};

export default function StatsPage() {
	return (
		<main>
			<StatsClient />
		</main>
	);
}
