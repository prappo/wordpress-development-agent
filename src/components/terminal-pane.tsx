import { Button } from '@wordpress/components';
import { useI18n } from '@wordpress/react-i18n';
import { FitAddon } from '@xterm/addon-fit';
import { WebLinksAddon } from '@xterm/addon-web-links';
import { Terminal } from '@xterm/xterm';
import '@xterm/xterm/css/xterm.css';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useIpcListener } from 'src/hooks/use-ipc-listener';
import { getIpcApi } from 'src/lib/get-ipc-api';

interface TerminalPaneProps {
	terminalId: string;
	siteId: string;
	cwd: string;
}

export function TerminalPane( { terminalId, siteId, cwd }: TerminalPaneProps ) {
	const { __ } = useI18n();
	const terminalRef = useRef< HTMLDivElement >( null );
	const xtermRef = useRef< Terminal | null >( null );
	const fitAddonRef = useRef< FitAddon | null >( null );
	const [ exited, setExited ] = useState( false );
	const terminalIdRef = useRef( terminalId );

	useEffect( () => {
		terminalIdRef.current = terminalId;
	}, [ terminalId ] );

	const handleTerminalOutput = useCallback(
		(
			_event: unknown,
			{ terminalId: tid, data }: { terminalId: string; siteId: string; data: string }
		) => {
			if ( tid === terminalIdRef.current && xtermRef.current ) {
				xtermRef.current.write( data );
			}
		},
		[]
	);

	const handleTerminalExit = useCallback(
		(
			_event: unknown,
			{ terminalId: tid }: { terminalId: string; siteId: string; exitCode: number; signal?: number }
		) => {
			if ( tid === terminalIdRef.current ) {
				setExited( true );
			}
		},
		[]
	);

	useIpcListener( 'terminal-output', handleTerminalOutput );
	useIpcListener( 'terminal-exit', handleTerminalExit );

	useEffect( () => {
		const container = terminalRef.current;
		if ( ! container ) {
			return;
		}

		const term = new Terminal( {
			cursorBlink: true,
			fontSize: 13,
			fontFamily: 'Menlo, Monaco, "Courier New", monospace',
			theme: {
				background: '#1e1e1e',
				foreground: '#d4d4d4',
				cursor: '#d4d4d4',
			},
		} );

		const fitAddon = new FitAddon();
		const webLinksAddon = new WebLinksAddon();

		term.loadAddon( fitAddon );
		term.loadAddon( webLinksAddon );
		term.open( container );

		xtermRef.current = term;
		fitAddonRef.current = fitAddon;

		requestAnimationFrame( () => {
			fitAddon.fit();
		} );

		term.onData( ( data ) => {
			getIpcApi().writeTerminal( terminalIdRef.current, data );
		} );

		const resizeObserver = new ResizeObserver( () => {
			requestAnimationFrame( () => {
				if ( fitAddonRef.current ) {
					fitAddonRef.current.fit();
				}
			} );
		} );
		resizeObserver.observe( container );

		term.onResize( ( { cols, rows } ) => {
			void getIpcApi().resizeTerminal( terminalIdRef.current, cols, rows );
		} );

		setExited( false );

		void ( async () => {
			const exists = await getIpcApi().hasTerminal( terminalId );
			if ( exists ) {
				const buffer = await getIpcApi().getTerminalBuffer( terminalId );
				if ( buffer ) {
					term.write( buffer );
				}
			} else {
				const cols = term.cols;
				const rows = term.rows;
				await getIpcApi().spawnTerminal( terminalId, siteId, cwd, cols, rows );
			}
		} )();

		return () => {
			resizeObserver.disconnect();
			term.dispose();
			xtermRef.current = null;
			fitAddonRef.current = null;
		};
	}, [ terminalId, siteId, cwd ] );

	const handleRestart = useCallback( async () => {
		await getIpcApi().killTerminal( terminalId );
		setExited( false );

		const term = xtermRef.current;
		if ( term ) {
			term.clear();
			await getIpcApi().spawnTerminal( terminalId, siteId, cwd, term.cols, term.rows );
		}
	}, [ terminalId, siteId, cwd ] );

	return (
		<div className="flex flex-col h-full w-full flex-1" style={ { minHeight: 0 } }>
			<div
				ref={ terminalRef }
				className="flex-1"
				style={ {
					minHeight: 0,
					backgroundColor: '#1e1e1e',
					padding: '4px',
				} }
			/>
			{ exited && (
				<div className="flex items-center justify-center p-2 bg-gray-100">
					<Button variant="secondary" onClick={ handleRestart }>
						{ __( 'Restart terminal' ) }
					</Button>
				</div>
			) }
		</div>
	);
}
