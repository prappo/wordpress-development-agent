import { SupportedLocale } from 'common/lib/locale';

// English is always required, and the other locales are optional.
type TranslatedLink = Partial< Record< SupportedLocale, string > > & { en: string };

const DOCS_LINKS = {
	docsStudio: {
		en: 'https://wordpress.org/playground/',
	},
	docsImportExport: {
		en: 'https://wordpress.org/playground/',
	},
	docsSites: {
		en: 'https://wordpress.org/playground/',
	},
	docsSync: {
		en: 'https://wordpress.org/playground/',
	},
	docsSyncSupportedSites: {
		en: 'https://wordpress.org/playground/',
	},
	docsCli: {
		en: 'https://wordpress.org/playground/',
	},
	docsBlueprints: {
		en: 'https://wordpress.org/playground/',
	},
	docsXdebug: {
		en: 'https://wordpress.org/playground/',
	},
	docsSslInStudio: {
		en: 'https://wordpress.org/playground/',
	},
} satisfies Record< `docs${ string }`, TranslatedLink >;

const BLOG_LINKS = {
	blogPreferredApps: {
		en: 'https://wordpress.org/playground/',
	},
	blogPreviewSites: {
		en: 'https://wordpress.org/playground/',
	},
} satisfies Record< `blog${ string }`, TranslatedLink >;

const A8C_LINKS = {
	a8cAiGuidelines: {
		en: 'https://automattic.com/ai-guidelines/',
	},
} satisfies Record< `a8c${ string }`, TranslatedLink >;

const LINKS = {
	...BLOG_LINKS,
	...DOCS_LINKS,
	...A8C_LINKS,
} as const satisfies Record< string, TranslatedLink >;

export type DocsLinkKey = keyof typeof LINKS;

/**
 * Returns the link for the given locale if it exists, otherwise, returns the English link.
 */
export function getLocalizedLink( locale: SupportedLocale, linkKey: DocsLinkKey ): string {
	const links = LINKS[ linkKey ];
	if ( locale in links ) {
		return links[ locale as keyof typeof links ];
	}
	return links.en;
}
