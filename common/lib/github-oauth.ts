import { GITHUB_CLIENT_ID, PROTOCOL_PREFIX } from 'common/constants';

const SCOPES = 'repo';
const REDIRECT_URI = `${ PROTOCOL_PREFIX }://github-auth`;

export function getGitHubAuthUrl(): string {
	const state = Math.random().toString( 36 ).substring( 2, 15 );
	const url = new URL( 'https://github.com/login/oauth/authorize' );
	url.searchParams.set( 'client_id', GITHUB_CLIENT_ID );
	url.searchParams.set( 'redirect_uri', REDIRECT_URI );
	url.searchParams.set( 'scope', SCOPES );
	url.searchParams.set( 'state', state );

	return url.toString();
}
