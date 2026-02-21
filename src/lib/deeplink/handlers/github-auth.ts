import * as Sentry from '@sentry/electron/main';
import { sendIpcEventToRenderer } from 'src/ipc-utils';
import {
	exchangeCodeForToken,
	gitHubTokenSchema,
	type GitHubStoredToken,
} from 'src/lib/github-oauth';
import { updateAppdata } from 'src/storage/user-data';

async function fetchGitHubUser(
	accessToken: string
): Promise< { login: string; avatar_url: string } > {
	const response = await fetch( 'https://api.github.com/user', {
		headers: {
			Authorization: `Bearer ${ accessToken }`,
			Accept: 'application/vnd.github+json',
		},
	} );

	if ( ! response.ok ) {
		throw new Error( `GitHub user fetch failed: ${ response.statusText }` );
	}

	return ( await response.json() ) as { login: string; avatar_url: string };
}

export async function handleGitHubAuthDeeplink( urlObject: URL ): Promise< void > {
	const code = urlObject.searchParams.get( 'code' );

	if ( ! code ) {
		const error = urlObject.searchParams.get( 'error' ) || 'No code in callback';
		void sendIpcEventToRenderer( 'github-auth-updated', { error: new Error( error ) } );
		return;
	}

	try {
		const accessToken = await exchangeCodeForToken( code );
		const user = await fetchGitHubUser( accessToken );

		const token: GitHubStoredToken = gitHubTokenSchema.parse( {
			accessToken,
			tokenType: 'bearer',
			scope: 'repo',
			username: user.login,
			avatarUrl: user.avatar_url,
		} );

		await updateAppdata( { githubToken: token } );
		void sendIpcEventToRenderer( 'github-auth-updated', { token } );
	} catch ( error ) {
		Sentry.captureException( error );
		void sendIpcEventToRenderer( 'github-auth-updated', { error } );
	}
}
