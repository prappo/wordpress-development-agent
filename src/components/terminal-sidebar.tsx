import { Button } from '@wordpress/components';
import { useI18n } from '@wordpress/react-i18n';
import { useCallback, useRef, useState } from 'react';
import { TerminalInstance } from 'src/hooks/use-terminal-instances';

interface TerminalSidebarProps {
	terminals: TerminalInstance[];
	activeTerminalId: string | null;
	onSelect: ( terminalId: string ) => void;
	onAdd: () => void;
	onRemove: ( terminalId: string ) => void;
	onRename: ( terminalId: string, name: string ) => void;
}

export function TerminalSidebar( {
	terminals,
	activeTerminalId,
	onSelect,
	onAdd,
	onRemove,
	onRename,
}: TerminalSidebarProps ) {
	const { __ } = useI18n();
	const [ editingId, setEditingId ] = useState< string | null >( null );
	const [ editValue, setEditValue ] = useState( '' );
	const inputRef = useRef< HTMLInputElement >( null );

	const startEditing = useCallback( ( terminal: TerminalInstance ) => {
		setEditingId( terminal.terminalId );
		setEditValue( terminal.name );
		setTimeout( () => inputRef.current?.select(), 0 );
	}, [] );

	const commitRename = useCallback( () => {
		if ( editingId && editValue.trim() ) {
			onRename( editingId, editValue.trim() );
		}
		setEditingId( null );
	}, [ editingId, editValue, onRename ] );

	const cancelRename = useCallback( () => {
		setEditingId( null );
	}, [] );

	return (
		<div className="w-48 flex flex-col border-r border-gray-200 bg-white">
			<div className="flex items-center justify-between px-3 py-2 border-b border-gray-200">
				<span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
					{ __( 'Terminals' ) }
				</span>
				<Button
					variant="tertiary"
					size="small"
					onClick={ onAdd }
					label={ __( 'New terminal' ) }
					icon={
						<svg
							width="16"
							height="16"
							viewBox="0 0 16 16"
							fill="none"
							xmlns="http://www.w3.org/2000/svg"
						>
							<path
								d="M8 3v10M3 8h10"
								stroke="currentColor"
								strokeWidth="1.5"
								strokeLinecap="round"
							/>
						</svg>
					}
				/>
			</div>
			<div className="flex-1 overflow-y-auto">
				{ terminals.map( ( terminal ) => (
					<div
						key={ terminal.terminalId }
						className={ `group flex items-center px-3 py-1.5 cursor-pointer text-sm ${
							terminal.terminalId === activeTerminalId
								? 'bg-blue-100 text-blue-800'
								: 'hover:bg-gray-50 text-gray-700'
						}` }
						onClick={ () => onSelect( terminal.terminalId ) }
						onDoubleClick={ () => startEditing( terminal ) }
					>
						{ editingId === terminal.terminalId ? (
							<input
								ref={ inputRef }
								className="flex-1 min-w-0 px-1 py-0 text-sm border border-blue-300 rounded outline-none bg-white"
								value={ editValue }
								onChange={ ( e ) => setEditValue( e.target.value ) }
								onBlur={ commitRename }
								onKeyDown={ ( e ) => {
									if ( e.key === 'Enter' ) {
										commitRename();
									} else if ( e.key === 'Escape' ) {
										cancelRename();
									}
								} }
								autoFocus
							/>
						) : (
							<>
								<span className="flex-1 truncate">{ terminal.name }</span>
								<button
									className="opacity-0 group-hover:opacity-100 ml-1 p-0.5 rounded hover:bg-gray-200 text-gray-400 hover:text-gray-600"
									onClick={ ( e ) => {
										e.stopPropagation();
										onRemove( terminal.terminalId );
									} }
									aria-label={ __( 'Close terminal' ) }
								>
									<svg
										width="12"
										height="12"
										viewBox="0 0 12 12"
										fill="none"
										xmlns="http://www.w3.org/2000/svg"
									>
										<path
											d="M3 3l6 6M9 3l-6 6"
											stroke="currentColor"
											strokeWidth="1.5"
											strokeLinecap="round"
										/>
									</svg>
								</button>
							</>
						) }
					</div>
				) ) }
			</div>
		</div>
	);
}
