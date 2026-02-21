import { createContext, useState, useEffect, useMemo, useCallback, ReactNode } from 'react';
import { useIpcListener } from 'src/hooks/use-ipc-listener';
import { getIpcApi } from 'src/lib/get-ipc-api';

export interface GitHubAuthContextType {
	isConnected: boolean;
	connect: () => void;
	disconnect: () => Promise< void >;
	user?: { username: string; avatarUrl: string };
}

interface GitHubAuthProviderProps {
	children: ReactNode;
}

export const GitHubAuthContext = createContext< GitHubAuthContextType >( {
	isConnected: false,
	connect: () => {
		// Placeholder
	},
	disconnect: () => Promise.resolve(),
} );

const GitHubAuthProvider: React.FC< GitHubAuthProviderProps > = ( { children } ) => {
	const [ isConnected, setIsConnected ] = useState( false );
	const [ user, setUser ] = useState< GitHubAuthContextType[ 'user' ] >( undefined );

	const connect = useCallback( () => getIpcApi().authenticateGitHub(), [] );

	const disconnect = useCallback( async () => {
		await getIpcApi().clearGitHubAuthenticationToken();
		setIsConnected( false );
		setUser( undefined );
	}, [] );

	useIpcListener( 'github-auth-updated', ( _event, payload ) => {
		if ( 'error' in payload ) {
			void getIpcApi().showErrorMessageBox( {
				title: 'GitHub authentication error',
				message: 'Please try again.',
			} );
			return;
		}

		const { token } = payload;
		setIsConnected( true );
		setUser( {
			username: token.username,
			avatarUrl: token.avatarUrl,
		} );
	} );

	useEffect( () => {
		async function run() {
			try {
				const token = await getIpcApi().getGitHubAuthenticationToken();
				if ( ! token ) {
					setIsConnected( false );
					return;
				}
				setIsConnected( true );
				setUser( {
					username: token.username,
					avatarUrl: token.avatarUrl,
				} );
			} catch ( err ) {
				console.error( err );
			}
		}
		void run();
	}, [] );

	const contextValue: GitHubAuthContextType = useMemo(
		() => ( {
			isConnected,
			connect,
			disconnect,
			user,
		} ),
		[ isConnected, connect, disconnect, user ]
	);

	return (
		<GitHubAuthContext.Provider value={ contextValue }>{ children }</GitHubAuthContext.Provider>
	);
};

export default GitHubAuthProvider;
