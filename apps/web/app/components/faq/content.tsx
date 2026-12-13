import type { FaqOption } from './types';

export const faq: FaqOption[] = [
	{
		id: '0',
		title: 'How does this tool work?',
		content: (
			<p>
				CutItDown uses zero width characters instead of the typical alphanumeric ones that URL shorteners use. When rendered,
				these characters appear invisible, but they're still there, which means that CutItDown is able to use them to encode
				information about your URL.
			</p>
		),
	},
	{
		id: '1',
		title: 'Why can I see some characters at the end of the link?',
		content: (
			<>
				<p>
					We try to only use characters which don't render as anything, but some devices might render them as boxes. If
					you see this, please{' '}
					<a
						className='text-cutitdown-purple-400 underline'
						href='https://github.com/cutitdown/cutitdown/issues/new'
						target='_blank'
						rel='noreferrer'
					>
						open a bug report
					</a>{' '}
					so we can address it!
				</p>
			</>
		),
	},
	{
		id: '2',
		title: (
			<>
				Why doesn't CutItDown work on <span className='text-cutitdown-purple-400'>[chat service]</span>?
			</>
		),
		content: (
			<p>
				Because zero width characters aren't commonly used, some chat services or social media platforms will strip them
				out. Which, unfortunately, prevents you from being able to share cutitdown URLs on those platforms.
			</p>
		),
	},
];
export const faqObject = Object.fromEntries(faq.map((option) => [option.id, option]));
export const firstFaqOption = faq[0];
