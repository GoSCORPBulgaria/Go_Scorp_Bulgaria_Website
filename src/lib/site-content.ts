import { getEntry } from 'astro:content';

export async function getEvergreenContent() {
	const entry = await getEntry('evergreen', 'site');
	if (!entry) {
		throw new Error('Missing evergreen site content.');
	}

	return entry.data;
}
