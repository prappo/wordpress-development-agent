import { render, act, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { vi } from 'vitest';
import GitHubAuthProvider from 'src/components/github-auth-provider';
import TopBar from 'src/components/top-bar';
import { store } from 'src/stores';

const mockAuthenticateGitHub = vi.fn();
const mockClearGitHubAuthenticationToken = vi.fn().mockResolvedValue( undefined );
const mockGetGitHubAuthenticationToken = vi.fn().mockResolvedValue( null );
const toggleMinWindowWidth = vi.fn();
vi.mock( 'src/lib/get-ipc-api', () => ( {
	__esModule: true,
	default: vi.fn(),
	getIpcApi: () => ( {
		showOpenFolderDialog: vi.fn(),
		generateProposedSitePath: vi.fn(),
		openURL: vi.fn(),
		toggleMinWindowWidth,
		showUserSettings: vi.fn(),
		authenticateGitHub: mockAuthenticateGitHub,
		isGitHubAuthenticated: vi.fn().mockResolvedValue( false ),
		getGitHubAuthenticationToken: mockGetGitHubAuthenticationToken,
		clearGitHubAuthenticationToken: mockClearGitHubAuthenticationToken,
		showErrorMessageBox: vi.fn(),
	} ),
} ) );

const renderWithProvider = ( children: React.ReactElement ) => {
	return render(
		<Provider store={ store }>
			<GitHubAuthProvider>{ children }</GitHubAuthProvider>
		</Provider>
	);
};

describe( 'TopBar', () => {
	beforeEach( () => {
		vi.clearAllMocks();
		mockGetGitHubAuthenticationToken.mockResolvedValue( null );
	} );

	it( 'renders settings button and GitHub button', async () => {
		await act( async () => renderWithProvider( <TopBar onToggleSidebar={ vi.fn() } /> ) );
		expect( screen.getByRole( 'button', { name: 'Open settings' } ) ).toBeVisible();
		expect( screen.getByRole( 'button', { name: 'GitHub' } ) ).toBeVisible();
	} );

	it( 'shows connect option when GitHub button is clicked', async () => {
		const user = userEvent.setup();

		await act( async () => renderWithProvider( <TopBar onToggleSidebar={ vi.fn() } /> ) );

		const githubButton = screen.getByRole( 'button', { name: 'GitHub' } );
		await user.click( githubButton );

		expect( screen.getByTestId( 'github-connect' ) ).toBeVisible();
	} );

	it( 'calls toggleMinWindowWidth when sidebar toggle button is clicked', async () => {
		const user = userEvent.setup();
		const onToggleSidebar = vi.fn().mockImplementation( () => {
			toggleMinWindowWidth( true );
		} );

		await act( async () => renderWithProvider( <TopBar onToggleSidebar={ onToggleSidebar } /> ) );

		const toggleButton = screen.getByRole( 'button', { name: 'Toggle sidebar' } );
		await user.click( toggleButton );

		expect( onToggleSidebar ).toHaveBeenCalledTimes( 1 );
		expect( toggleMinWindowWidth ).toHaveBeenCalledTimes( 1 );
	} );
} );
