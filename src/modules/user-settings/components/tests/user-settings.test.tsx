// To run tests, execute `npm run test -- src/modules/user-settings/components/tests/user-settings.test.tsx` from the root directory
import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { vi } from 'vitest';
import { useIpcListener } from 'src/hooks/use-ipc-listener';
import { UserSettings } from 'src/modules/user-settings';
import { store } from 'src/stores';

vi.mock( 'src/lib/app-globals', () => ( {
	getAppGlobals: vi.fn( () => ( {
		platform: 'darwin',
	} ) ),
	isMac: vi.fn( () => true ),
	isWindows: vi.fn( () => false ),
	isWindowsStore: vi.fn( () => false ),
} ) );
vi.mock( 'src/hooks/use-feature-flags' );
vi.mock( 'src/hooks/use-ipc-listener' );

vi.mock( 'src/lib/get-ipc-api', () => ( {
	getIpcApi: () => ( {
		getUserTerminal: vi.fn().mockResolvedValue( 'terminal' ),
		getUserEditor: vi.fn().mockResolvedValue( 'vscode' ),
		getInstalledAppsAndTerminals: vi.fn().mockResolvedValue( {
			terminals: [ 'terminal' ],
			editors: [ 'vscode' ],
		} ),
		isStudioCliInstalled: vi.fn().mockResolvedValue( true ),
	} ),
} ) );

function renderWithProvider( component: React.ReactElement ) {
	return render( <Provider store={ store }>{ component }</Provider> );
}

const mockIpcEvent = {
	ports: [],
	sender: {} as unknown as Electron.IpcRenderer,
	preventDefault: vi.fn(),
	defaultPrevented: false,
};

describe( 'UserSettings', () => {
	beforeEach( () => {
		// Triggers IPC listener to show modal
		vi.mocked( useIpcListener ).mockImplementationOnce( ( listener, callback ) => {
			if ( listener === 'user-settings' ) {
				callback( mockIpcEvent, {} );
			}
		} );
	} );

	it( 'shows preferences content when opened', async () => {
		renderWithProvider( <UserSettings /> );

		await waitFor( () => {
			expect( screen.getByText( 'Language' ) ).toBeInTheDocument();
			expect( screen.getByText( 'Terminal application' ) ).toBeInTheDocument();
			expect( screen.getByText( 'Studio CLI' ) ).toBeInTheDocument();
		} );
	} );

	it( 'does not show Account or Usage tabs', async () => {
		renderWithProvider( <UserSettings /> );

		await waitFor( () => {
			expect( screen.getByText( 'Language' ) ).toBeInTheDocument();
		} );

		expect( screen.queryByText( 'Account' ) ).not.toBeInTheDocument();
		expect( screen.queryByText( 'Usage' ) ).not.toBeInTheDocument();
		expect( screen.queryByText( 'Log in' ) ).not.toBeInTheDocument();
		expect( screen.queryByText( 'Log out' ) ).not.toBeInTheDocument();
	} );

	it( 'opens settings modal via IPC listener', async () => {
		vi.mocked( useIpcListener ).mockImplementation( ( listener, callback ) => {
			if ( listener === 'user-settings' ) {
				setTimeout( () => callback( mockIpcEvent, {} ), 0 );
			}
		} );

		renderWithProvider( <UserSettings /> );

		await waitFor( () => {
			expect( screen.getByText( 'Language' ) ).toBeInTheDocument();
		} );
	} );
} );
