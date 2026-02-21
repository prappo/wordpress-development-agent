import { Icon, drawerLeft, cog } from '@wordpress/icons';
import { useI18n } from '@wordpress/react-i18n';
import { useState, useRef } from 'react';
import Button from 'src/components/button';
import { Tooltip } from 'src/components/tooltip';
import { useGitHubAuth } from 'src/hooks/use-github-auth';
import { getIpcApi } from 'src/lib/get-ipc-api';

interface TopBarProps {
	onToggleSidebar: () => void;
}

const DEFAULT_TOOLTIP_PLACEMENT = 'bottom-start';

function GitHubIcon( { className }: { className?: string } ) {
	return (
		<svg
			className={ className }
			width="24"
			height="24"
			viewBox="0 0 24 24"
			fill="currentColor"
			aria-hidden="true"
		>
			<path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.866-.013-1.7-2.782.604-3.369-1.341-3.369-1.341-.454-1.155-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
		</svg>
	);
}

function ToggleSidebar( { onToggleSidebar }: TopBarProps ) {
	const { __ } = useI18n();
	return (
		<div className="app-no-drag-region">
			<Tooltip
				text={ __( 'Toggle sidebar' ) }
				className="h-6"
				placement={ DEFAULT_TOOLTIP_PLACEMENT }
			>
				<Button onClick={ onToggleSidebar } variant="icon" aria-label={ __( 'Toggle sidebar' ) }>
					<Icon className="text-white" icon={ drawerLeft } size={ 24 } />
				</Button>
			</Tooltip>
		</div>
	);
}

function SettingsButton() {
	const { __ } = useI18n();
	return (
		<Button
			onClick={ () => getIpcApi().showUserSettings( 'preferences' ) }
			aria-label={ __( 'Open settings' ) }
			variant="icon"
			data-testid="settings-button"
		>
			<Icon className="text-white" size={ 24 } icon={ cog } />
		</Button>
	);
}

function GitHubButton() {
	const { __ } = useI18n();
	const { isConnected, connect, disconnect, user } = useGitHubAuth();
	const [ isOpen, setIsOpen ] = useState( false );
	const buttonRef = useRef< HTMLDivElement >( null );

	return (
		<div className="relative" ref={ buttonRef }>
			<Tooltip text={ __( 'GitHub' ) } placement="bottom-start">
				<Button
					onClick={ () => setIsOpen( ! isOpen ) }
					aria-label={ __( 'GitHub' ) }
					variant="icon"
					data-testid="github-button"
				>
					<GitHubIcon className="text-white" />
				</Button>
			</Tooltip>
			{ isOpen && (
				<div
					className="absolute right-0 top-full mt-1 bg-white rounded shadow-lg z-50 min-w-[200px] py-1"
					data-testid="github-dropdown"
				>
					{ isConnected && user ? (
						<>
							<div className="flex items-center gap-2 px-3 py-2 border-b border-gray-100">
								<img
									src={ user.avatarUrl }
									alt={ user.username }
									className="w-6 h-6 rounded-full"
								/>
								<span className="text-sm text-gray-900">{ user.username }</span>
							</div>
							<button
								onClick={ () => {
									void disconnect();
									setIsOpen( false );
								} }
								className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
								data-testid="github-disconnect"
							>
								{ __( 'Disconnect' ) }
							</button>
						</>
					) : (
						<button
							onClick={ () => {
								connect();
								setIsOpen( false );
							} }
							className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
							data-testid="github-connect"
						>
							{ __( 'Connect with GitHub' ) }
						</button>
					) }
				</div>
			) }
		</div>
	);
}

export default function TopBar( { onToggleSidebar }: TopBarProps ) {
	return (
		<div className="flex justify-between items-center text-white px-2 pb-2 pt-1.5">
			<div className="flex items-center space-x-1.5 rtl:space-x-reverse">
				<ToggleSidebar onToggleSidebar={ onToggleSidebar } />
			</div>

			<div className="app-no-drag-region flex items-center space-x-1.5 rtl:space-x-reverse">
				<SettingsButton />
				<GitHubButton />
			</div>
		</div>
	);
}
