import { useCallback, useEffect } from 'react';
import { useAppDispatch } from 'src/stores';
import { useSaveLastSeenVersionMutation } from 'src/stores/app-version-api';
import { saveOnboardingStatus } from 'src/stores/onboarding-slice';

export function Onboarding() {
	const dispatch = useAppDispatch();
	const [ saveLastSeenVersion ] = useSaveLastSeenVersionMutation();

	const handleSkip = useCallback( async () => {
		// Save current app version to prevent What's New from showing for new users
		await saveLastSeenVersion( window.appGlobals.appVersion );

		await dispatch( saveOnboardingStatus( true ) );
	}, [ dispatch, saveLastSeenVersion ] );

	useEffect( () => {
		void handleSkip();
	}, [ handleSkip ] );

	return null;
}
