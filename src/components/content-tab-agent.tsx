import { Button } from '@wordpress/components';
import { useI18n } from '@wordpress/react-i18n';
import { FitAddon } from '@xterm/addon-fit';
import { WebLinksAddon } from '@xterm/addon-web-links';
import { Terminal } from '@xterm/xterm';
import '@xterm/xterm/css/xterm.css';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useIpcListener } from 'src/hooks/use-ipc-listener';
import { getIpcApi } from 'src/lib/get-ipc-api';

interface ContentTabAgentProps {
	selectedSite: SiteDetails;
}

export function ContentTabAgent( { selectedSite }: ContentTabAgentProps ) {
	const { __ } = useI18n();
	const terminalRef = useRef< HTMLDivElement >( null );
	const xtermRef = useRef< Terminal | null >( null );
	const fitAddonRef = useRef< FitAddon | null >( null );
	const [ exited, setExited ] = useState( false );
	const terminalIdRef = useRef( `agent-${ selectedSite.id }` );

	// Keep terminalIdRef in sync
	useEffect( () => {
		terminalIdRef.current = `agent-${ selectedSite.id }`;
	}, [ selectedSite.id ] );

	const handleTerminalOutput = useCallback(
		(
			_event: unknown,
			{ terminalId, data }: { terminalId: string; siteId: string; data: string }
		) => {
			if ( terminalId === terminalIdRef.current && xtermRef.current ) {
				xtermRef.current.write( data );
			}
		},
		[]
	);

	const handleTerminalExit = useCallback(
		(
			_event: unknown,
			{ terminalId }: { terminalId: string; siteId: string; exitCode: number; signal?: number }
		) => {
			if ( terminalId === terminalIdRef.current ) {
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

		// Small delay to allow the container to be sized correctly before fitting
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

		const terminalId = `agent-${ selectedSite.id }`;
		const siteId = selectedSite.id;
		const cwd = selectedSite.path + '/wp-content';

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
				await getIpcApi().spawnTerminal( terminalId, siteId, cwd, cols, rows, 'claude' );
			}
		} )();

		return () => {
			resizeObserver.disconnect();
			term.dispose();
			xtermRef.current = null;
			fitAddonRef.current = null;
		};
	}, [ selectedSite.id, selectedSite.path ] );

	const handleRestart = useCallback( async () => {
		const terminalId = terminalIdRef.current;
		await getIpcApi().killTerminal( terminalId );
		setExited( false );

		const term = xtermRef.current;
		if ( term ) {
			term.clear();
			const siteId = selectedSite.id;
			const cwd = selectedSite.path + '/wp-content';
			await getIpcApi().spawnTerminal( terminalId, siteId, cwd, term.cols, term.rows, 'claude' );
		}
	}, [ selectedSite.id, selectedSite.path ] );

	return (
		<div className="flex flex-col h-full w-full" style={ { minHeight: 0 } }>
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
						{ __( 'Restart Claude Code' ) }
					</Button>
				</div>
			) }
		</div>
	);
}
