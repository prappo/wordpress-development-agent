import { useContext } from 'react';
import { GitHubAuthContext, type GitHubAuthContextType } from 'src/components/github-auth-provider';

export const useGitHubAuth = (): GitHubAuthContextType => {
	const context = useContext( GitHubAuthContext );

	if ( ! context ) {
		throw new Error( 'useGitHubAuth must be used within a GitHubAuthProvider' );
	}

	return context;
};
