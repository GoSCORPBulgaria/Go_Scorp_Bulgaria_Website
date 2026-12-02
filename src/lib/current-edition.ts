import { getEntry } from 'astro:content';

export async function getCurrentEdition() {
	const settings = await getEntry('settings', 'settings');
	if (!settings) {
		throw new Error('Missing settings entry for the current edition.');
	}

	const editionId = settings.data.currentEdition;
	const [edition, team] = await Promise.all([
		getEntry('editions', editionId),
		getEntry('team', editionId),
	]);

	if (!edition) {
		throw new Error(`Missing edition content for ${editionId}.`);
	}
	if (!team) {
		throw new Error(`Missing team content for ${editionId}.`);
	}

	return { edition, team };
}
