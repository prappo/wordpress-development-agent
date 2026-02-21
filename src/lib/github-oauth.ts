import { z } from 'zod';
import { GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, PROTOCOL_PREFIX } from 'common/constants';
import { loadUserData } from 'src/storage/user-data';

export const gitHubTokenSchema = z.object( {
	accessToken: z.string(),
	tokenType: z.string(),
	scope: z.string(),
	username: z.string(),
	avatarUrl: z.string(),
} );

export type GitHubStoredToken = z.infer< typeof gitHubTokenSchema >;

async function getToken(): Promise< GitHubStoredToken | null > {
	try {
		const userData = await loadUserData();
		return gitHubTokenSchema.parse( userData.githubToken );
	} catch ( error ) {
		return null;
	}
}

export async function getGitHubAuthenticationToken(): Promise< GitHubStoredToken | null > {
	return getToken();
}

export async function isGitHubAuthenticated(): Promise< boolean > {
	const token = await getToken();
	return !! token;
}

export async function exchangeCodeForToken( code: string ): Promise< string > {
	const response = await fetch( 'https://github.com/login/oauth/access_token', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Accept: 'application/json',
		},
		body: JSON.stringify( {
			client_id: GITHUB_CLIENT_ID,
			client_secret: GITHUB_CLIENT_SECRET,
			code,
			redirect_uri: `${ PROTOCOL_PREFIX }://github-auth`,
		} ),
	} );

	if ( ! response.ok ) {
		throw new Error( `GitHub token exchange failed: ${ response.statusText }` );
	}

	const data = ( await response.json() ) as { access_token?: string; error?: string };

	if ( data.error || ! data.access_token ) {
		throw new Error( data.error || 'No access token in response' );
	}

	return data.access_token;
}
