import { render, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { vi } from 'vitest';
import { createTestStore } from 'src/lib/test-utils';
import { Onboarding } from 'src/modules/onboarding';

const mockSaveLastSeenVersion = vi.fn();

vi.mock( 'src/stores/app-version-api', async () => {
	const actual = ( await vi.importActual( 'src/stores/app-version-api' ) ) || {};
	return {
		...actual,
		useSaveLastSeenVersionMutation: vi.fn( () => [
			mockSaveLastSeenVersion,
			{ isLoading: false, isSuccess: false, isError: false },
		] ),
	};
} );

const mockSaveOnboarding = vi.fn();

vi.mock( 'src/lib/get-ipc-api', () => ( {
	getIpcApi: vi.fn( () => ( {
		saveOnboarding: mockSaveOnboarding,
	} ) ),
} ) );

const renderWithProvider = ( children: React.ReactElement ) => {
	const store = createTestStore();
	return render( <Provider store={ store }>{ children }</Provider> );
};

describe( 'Onboarding Component', () => {
	beforeEach( () => {
		vi.clearAllMocks();
		mockSaveLastSeenVersion.mockResolvedValue( { data: undefined } as never );
		mockSaveOnboarding.mockResolvedValue( undefined as never );
		window.appGlobals = { appVersion: '1.0.0' } as typeof window.appGlobals;
	} );

	it( 'renders nothing (auto-skips)', () => {
		const { container } = renderWithProvider( <Onboarding /> );
		expect( container.innerHTML ).toBe( '' );
	} );

	it( 'automatically completes onboarding on mount', async () => {
		renderWithProvider( <Onboarding /> );

		await waitFor( () => {
			expect( mockSaveOnboarding ).toHaveBeenCalledWith( true );
		} );
	} );

	it( 'saves the current app version on mount', async () => {
		const mockAppVersion = '1.0.0';
		window.appGlobals = { appVersion: mockAppVersion } as typeof window.appGlobals;

		renderWithProvider( <Onboarding /> );

		await waitFor( () => {
			expect( mockSaveLastSeenVersion ).toHaveBeenCalledWith( mockAppVersion );
		} );
	} );
} );
