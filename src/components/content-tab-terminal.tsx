import { useEffect } from 'react';
import { TerminalPane } from 'src/components/terminal-pane';
import { TerminalSidebar } from 'src/components/terminal-sidebar';
import { useTerminalInstances } from 'src/hooks/use-terminal-instances';

interface ContentTabTerminalProps {
	selectedSite: SiteDetails;
}

export function ContentTabTerminal( { selectedSite }: ContentTabTerminalProps ) {
	const {
		terminals,
		activeTerminalId,
		setActiveTerminalId,
		addTerminal,
		removeTerminal,
		renameTerminal,
	} = useTerminalInstances( selectedSite.id );

	// Auto-create first terminal on mount if none exist
	useEffect( () => {
		if ( terminals.length === 0 ) {
			addTerminal();
		}
	}, [ terminals.length, addTerminal ] );

	return (
		<div className="flex flex-row h-full w-full" style={ { minHeight: 0 } }>
			<TerminalSidebar
				terminals={ terminals }
				activeTerminalId={ activeTerminalId }
				onSelect={ setActiveTerminalId }
				onAdd={ addTerminal }
				onRemove={ removeTerminal }
				onRename={ renameTerminal }
			/>
			{ activeTerminalId && (
				<TerminalPane
					key={ activeTerminalId }
					terminalId={ activeTerminalId }
					siteId={ selectedSite.id }
					cwd={ selectedSite.path }
				/>
			) }
		</div>
	);
}
