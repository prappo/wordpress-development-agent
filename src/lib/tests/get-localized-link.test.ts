import { getLocalizedLink } from 'src/lib/get-localized-link';

describe( 'getLocalizedLink', () => {
	it( 'should return the English URL when locale is en', () => {
		expect( getLocalizedLink( 'en', 'blogPreviewSites' ) ).toBe(
			'https://wordpress.org/playground/'
		);
	} );

	it( 'should return the English URL when locale has no translation', () => {
		expect( getLocalizedLink( 'uk', 'blogPreviewSites' ) ).toBe(
			'https://wordpress.org/playground/'
		);
		expect( getLocalizedLink( 'tr', 'blogPreviewSites' ) ).toBe(
			'https://wordpress.org/playground/'
		);
	} );

	it( 'should return the English URL for any locale since localized variants no longer exist', () => {
		expect( getLocalizedLink( 'es', 'blogPreviewSites' ) ).toBe(
			'https://wordpress.org/playground/'
		);
		expect( getLocalizedLink( 'ja', 'blogPreviewSites' ) ).toBe(
			'https://wordpress.org/playground/'
		);
		expect( getLocalizedLink( 'pt-br', 'blogPreviewSites' ) ).toBe(
			'https://wordpress.org/playground/'
		);
	} );
	describe( 'getLocalizedLink for docs', () => {
		it( 'should return English URLs when locale is en', () => {
			expect( getLocalizedLink( 'en', 'docsStudio' ) ).toBe( 'https://wordpress.org/playground/' );
			expect( getLocalizedLink( 'en', 'docsImportExport' ) ).toBe(
				'https://wordpress.org/playground/'
			);
		} );

		it( 'should return English URLs when locale is not in available translations', () => {
			expect( getLocalizedLink( 'uk', 'docsSites' ) ).toBe( 'https://wordpress.org/playground/' );
			expect( getLocalizedLink( 'fr', 'docsSync' ) ).toBe( 'https://wordpress.org/playground/' );
		} );

		it( 'should return English URLs for any locale since localized variants no longer exist', () => {
			expect( getLocalizedLink( 'es', 'docsStudio' ) ).toBe( 'https://wordpress.org/playground/' );
			expect( getLocalizedLink( 'es', 'docsSync' ) ).toBe( 'https://wordpress.org/playground/' );
		} );
	} );
} );
