import { useEffect, useState } from 'react';
import { useSha256 } from 'src/hooks/use-sha256';

const defaultImageUri = '';
const defaultImageUriDark = '';
const defaultDetailedImageUri = '';

export function useGravatarUrl( email?: string, isBlack = false, detailedDefaultImage = false ) {
	const sha256 = useSha256();
	const [ gravatarUrl, setGravatarUrl ] = useState( '' );

	let fallbackImageUri: string;
	if ( detailedDefaultImage ) {
		fallbackImageUri = defaultDetailedImageUri;
	} else if ( isBlack ) {
		fallbackImageUri = defaultImageUriDark;
	} else {
		fallbackImageUri = defaultImageUri;
	}

	useEffect( () => {
		if ( email ) {
			void sha256( email ).then( ( emailHash ) =>
				setGravatarUrl(
					`https://www.gravatar.com/avatar/${ emailHash }?d=${ encodeURI( fallbackImageUri ) }`
				)
			);
		}
	}, [ fallbackImageUri, email, sha256 ] );
	return gravatarUrl;
}
