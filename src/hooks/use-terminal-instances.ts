import { useCallback, useEffect, useState } from 'react';
import { getIpcApi } from 'src/lib/get-ipc-api';

export interface TerminalInstance {
	terminalId: string;
	name: string;
}

const siteTerminals = new Map< string, TerminalInstance[] >();

let counter = 0;

function generateTerminalId(): string {
	counter++;
	return `term-${ Date.now() }-${ counter }`;
}

export function useTerminalInstances( siteId: string ) {
	const [ terminals, setTerminals ] = useState< TerminalInstance[] >( () => {
		return siteTerminals.get( siteId ) ?? [];
	} );
	const [ activeTerminalId, setActiveTerminalId ] = useState< string | null >( () => {
		const existing = siteTerminals.get( siteId );
		return existing && existing.length > 0 ? existing[ existing.length - 1 ].terminalId : null;
	} );

	// Sync state when siteId changes
	useEffect( () => {
		const existing = siteTerminals.get( siteId ) ?? [];
		setTerminals( existing );
		setActiveTerminalId( existing.length > 0 ? existing[ existing.length - 1 ].terminalId : null );
	}, [ siteId ] );

	// Persist to module-level map on changes
	useEffect( () => {
		siteTerminals.set( siteId, terminals );
	}, [ siteId, terminals ] );

	const addTerminal = useCallback( () => {
		const terminalId = generateTerminalId();
		setTerminals( ( prev ) => {
			const num = prev.length + 1;
			const instance: TerminalInstance = { terminalId, name: `Terminal ${ num }` };
			return [ ...prev, instance ];
		} );
		setActiveTerminalId( terminalId );
		return terminalId;
	}, [] );

	const removeTerminal = useCallback(
		( id: string ) => {
			void getIpcApi().killTerminal( id );
			setTerminals( ( prev ) => {
				const updated = prev.filter( ( t ) => t.terminalId !== id );
				if ( activeTerminalId === id ) {
					const idx = prev.findIndex( ( t ) => t.terminalId === id );
					const nextIdx = Math.min( idx, updated.length - 1 );
					setActiveTerminalId( updated[ nextIdx ]?.terminalId ?? null );
				}
				return updated;
			} );
		},
		[ activeTerminalId ]
	);

	const renameTerminal = useCallback( ( id: string, name: string ) => {
		setTerminals( ( prev ) => prev.map( ( t ) => ( t.terminalId === id ? { ...t, name } : t ) ) );
	}, [] );

	return {
		terminals,
		activeTerminalId,
		setActiveTerminalId,
		addTerminal,
		removeTerminal,
		renameTerminal,
	};
}
