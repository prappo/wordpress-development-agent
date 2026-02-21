import * as pty from 'node-pty';

const MAX_BUFFER_SIZE = 100_000;

interface PtyInstance {
	process: pty.IPty;
	buffer: string;
	onData: ( ( data: string ) => void ) | null;
	onExit: ( ( exitCode: number, signal?: number ) => void ) | null;
}

const instances = new Map< string, PtyInstance >();
const terminalToSite = new Map< string, string >();

function getShell(): string {
	if ( process.platform === 'win32' ) {
		return process.env.ComSpec || 'powershell.exe';
	}
	return process.env.SHELL || '/bin/bash';
}

export function spawnTerminal(
	terminalId: string,
	siteId: string,
	cwd: string,
	cols: number,
	rows: number,
	command?: string
): void {
	if ( instances.has( terminalId ) ) {
		return;
	}

	const shell = getShell();
	const proc = pty.spawn( shell, [], {
		name: 'xterm-256color',
		cols,
		rows,
		cwd,
		env: process.env as Record< string, string >,
	} );

	const instance: PtyInstance = {
		process: proc,
		buffer: '',
		onData: null,
		onExit: null,
	};

	proc.onData( ( data: string ) => {
		instance.buffer += data;
		if ( instance.buffer.length > MAX_BUFFER_SIZE ) {
			instance.buffer = instance.buffer.slice( -MAX_BUFFER_SIZE );
		}
		instance.onData?.( data );
	} );

	proc.onExit( ( { exitCode, signal } ) => {
		instance.onExit?.( exitCode, signal );
		instances.delete( terminalId );
		terminalToSite.delete( terminalId );
	} );

	instances.set( terminalId, instance );
	terminalToSite.set( terminalId, siteId );

	if ( command ) {
		const lineEnding = process.platform === 'win32' ? '\r\n' : '\n';
		proc.write( command + lineEnding );
	}
}

export function setTerminalListeners(
	terminalId: string,
	onData: ( data: string ) => void,
	onExit: ( exitCode: number, signal?: number ) => void
): void {
	const instance = instances.get( terminalId );
	if ( ! instance ) {
		return;
	}
	instance.onData = onData;
	instance.onExit = onExit;
}

export function writeToTerminal( terminalId: string, data: string ): void {
	instances.get( terminalId )?.process.write( data );
}

export function resizeTerminal( terminalId: string, cols: number, rows: number ): void {
	const instance = instances.get( terminalId );
	if ( instance ) {
		try {
			instance.process.resize( cols, rows );
		} catch {
			// Process may have already exited
		}
	}
}

export function getBufferedOutput( terminalId: string ): string {
	return instances.get( terminalId )?.buffer ?? '';
}

export function hasTerminal( terminalId: string ): boolean {
	return instances.has( terminalId );
}

export function killTerminal( terminalId: string ): void {
	const instance = instances.get( terminalId );
	if ( instance ) {
		instance.onData = null;
		instance.onExit = null;
		try {
			instance.process.kill();
		} catch {
			// Already dead
		}
		instances.delete( terminalId );
		terminalToSite.delete( terminalId );
	}
}

export function killTerminalsForSite( siteId: string ): void {
	for ( const [ terminalId, sid ] of [ ...terminalToSite.entries() ] ) {
		if ( sid === siteId ) {
			killTerminal( terminalId );
		}
	}
}

export function killAllTerminals(): void {
	for ( const terminalId of [ ...instances.keys() ] ) {
		killTerminal( terminalId );
	}
}
