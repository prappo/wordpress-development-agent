import { sendIpcEventToRenderer } from 'src/ipc-utils';
import * as ptyManager from './pty-manager';
import type { IpcMainInvokeEvent } from 'electron';

export async function spawnTerminal(
	_event: IpcMainInvokeEvent,
	terminalId: string,
	siteId: string,
	cwd: string,
	cols: number,
	rows: number,
	command?: string
): Promise< void > {
	ptyManager.spawnTerminal( terminalId, siteId, cwd, cols, rows, command );
	ptyManager.setTerminalListeners(
		terminalId,
		( data: string ) => {
			void sendIpcEventToRenderer( 'terminal-output', { terminalId, siteId, data } );
		},
		( exitCode: number, signal?: number ) => {
			void sendIpcEventToRenderer( 'terminal-exit', { terminalId, siteId, exitCode, signal } );
		}
	);
}

export function writeTerminal(
	_event: IpcMainInvokeEvent,
	terminalId: string,
	data: string
): void {
	ptyManager.writeToTerminal( terminalId, data );
}

export async function resizeTerminal(
	_event: IpcMainInvokeEvent,
	terminalId: string,
	cols: number,
	rows: number
): Promise< void > {
	ptyManager.resizeTerminal( terminalId, cols, rows );
}

export async function killTerminal(
	_event: IpcMainInvokeEvent,
	terminalId: string
): Promise< void > {
	ptyManager.killTerminal( terminalId );
}

export async function getTerminalBuffer(
	_event: IpcMainInvokeEvent,
	terminalId: string
): Promise< string > {
	return ptyManager.getBufferedOutput( terminalId );
}

export async function hasTerminal(
	_event: IpcMainInvokeEvent,
	terminalId: string
): Promise< boolean > {
	return ptyManager.hasTerminal( terminalId );
}

export async function killTerminalsForSite(
	_event: IpcMainInvokeEvent,
	siteId: string
): Promise< void > {
	ptyManager.killTerminalsForSite( siteId );
}
