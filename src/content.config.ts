import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const evergreen = defineCollection({
	loader: glob({ base: './src/content/evergreen', pattern: '**/*.yaml' }),
	schema: z.object({
		translations: z
			.object({ bg: z.record(z.string(), z.string()) })
			.optional(),
		organization: z.object({
			name: z.string().min(1),
			description: z.string().min(1),
			mission: z.string().min(1),
			objectives: z.array(z.string().min(1)).min(1),
			instagramUrl: z.url(),
			linktreeUrl: z.url(),
		}),
		eligibility: z.object({
			status: z.string().min(1),
			criteria: z.array(z.string().min(1)).min(1),
		}),
		visa: z.object({
			status: z.string().min(1),
			summary: z.string().min(1),
			guidanceUrl: z.url(),
		}),
		currencyNote: z.string().min(1),
		cancellationPolicy: z.object({
			status: z.string().min(1),
			refundTerms: z
				.array(
					z.object({
						condition: z.string().min(1),
						refundPercentage: z.number().min(0).max(100),
					}),
				)
				.min(1),
		}),
	}),
});

const editions = defineCollection({
	loader: glob({ base: './src/content/editions', pattern: '**/*.yaml' }),
	schema: z.object({
		translations: z
			.object({ bg: z.record(z.string(), z.string()) })
			.optional(),
		year: z.number().int(),
		title: z.string().min(1),
		editionNumber: z.number().int().positive().optional(),
		theme: z.string().min(1),
		tagline: z.string().min(1).optional(),
		subtitle: z.string().min(1).optional(),
		programDates: z.string().min(1),
		programDuration: z.string().min(1),
		cities: z
			.array(
				z.object({
					name: z.string().min(1),
					dates: z.string().min(1),
					gallery: z
						.array(
							z.object({
								file: z.string().min(1),
								alt: z.string().min(1),
							}),
						),
					description: z.string().min(1),
					highlights: z.array(z.string().min(1)),
				}),
			),
		logistics: z.object({
			accommodation: z.string().min(1),
			accommodationDetails: z.string().min(1),
			transportation: z.string().min(1),
			transportationDetails: z.string().min(1),
		}),
		agenda: z.string().min(1),
		socialProgram: z.array(z.string().min(1)),
		fee: z.object({
			amount: z.number().positive().optional(),
			currency: z.string().length(3).optional(),
			includes: z.array(z.string().min(1)).min(1),
		}),
		livingCosts: z.array(
			z.object({
				item: z.string().min(1),
				amount: z.number().nonnegative(),
				currency: z.string().length(3),
			}),
		),
		cancellationSchedule: z.object({
			status: z.string().min(1),
			windows: z.array(
				z.object({
					cutoff: z.string().min(1),
					refundPercentage: z.number().min(0).max(100),
				}),
			),
		}),
		applicationData: z.object({
			sheetId: z.string(),
			relayEndpoint: z.string(),
			accessList: z.array(
				z.object({
					name: z.string().min(1),
					email: z.email(),
					role: z.string().min(1),
				}),
			),
			dataRetentionNote: z.string().min(1),
		}),
	}),
});

const team = defineCollection({
	loader: glob({ base: './src/content/team', pattern: '**/*.yaml' }),
	schema: z.object({
		translations: z
			.object({ bg: z.record(z.string(), z.string()) })
			.optional(),
		year: z.number().int(),
		members: z
			.array(
				z.object({
					name: z.string().min(1),
					role: z.string().min(1),
					city: z.string().optional(),
				}),
			),
		contacts: z.array(
			z.object({
				name: z.string().min(1),
				role: z.string().min(1),
				emails: z.array(z.email()).min(1),
				phone: z.string().min(1),
			}),
		),
	}),
});

const pastEditions = defineCollection({
	loader: glob({ base: './src/content/past-editions', pattern: '**/*.yaml' }),
	schema: z.object({
		translations: z
			.object({ bg: z.record(z.string(), z.string()) })
			.optional(),
		year: z.number().int(),
		theme: z.string().min(1),
		cities: z.array(z.string().min(1)),
		summary: z.string().min(1),
		imageAlt: z.string().min(1),
	}),
});

const settings = defineCollection({
	loader: glob({ base: './src/content/settings', pattern: '**/*.yaml' }),
	schema: z.object({
		currentEdition: z.string().regex(/^\d{4}$/),
	}),
});

const admins = defineCollection({
	loader: glob({ base: './src/content/admins', pattern: '**/*.yaml' }),
	schema: z.object({
		admins: z.array(
			z.object({
				email: z.email(),
				name: z.string().min(1),
				role: z.enum(['admin', 'editor']),
			}),
		),
	}),
});

const locales = defineCollection({
	loader: glob({ base: './src/content/locales', pattern: '**/*.yaml' }),
	schema: z.object({
		messages: z.record(z.string(), z.string()),
	}),
});

export const collections = { evergreen, editions, team, pastEditions, settings, admins, locales };
