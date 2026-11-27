import ScrollArea from './shared/ScrollArea';
import { useAuth } from '../contexts/AuthContext';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './side-bar/Sidebar';
import Player from './player/Player';
import ExpandedPlayer from './player/ExpandedPlayer';
import Header from './header/Header';
import NowPlayingPanel from './now-playing/NowPlayingPanel';
import ResizeHandle from './shared/ResizeHandle';
import CatalogBoundary from './catalog/CatalogBoundary';

import PreviewBanner from './auth/PreviewBanner';

export default function Layout() {
  const { user } = useAuth();
  const [libraryExpanded, setLibraryExpanded] = useState(false);
  const [libraryCollapsed, setLibraryCollapsed] = useState(false);
  const [widths, setWidths] = useState({ library: 320, nowPlaying: 360 });
  const workspace = useRef(null);
  const expandButton = useRef(null);
  const mobileButton = useRef(null);
  const content = useRef(null);
  const playerExpandButton = useRef(null);
  const { pathname } = useLocation();
  const [playerExpanded, setPlayerExpanded] = useState(false);

  useLayoutEffect(() => {
    content.current?.scrollTo({ top: 0 });
  }, [pathname]);

  useEffect(() => {
    function close(event) {
      if (event.key !== 'Escape') return;
      if (playerExpanded) {
        setPlayerExpanded(false);
        requestAnimationFrame(() => playerExpandButton.current?.focus());
        return;
      }
      setLibraryExpanded(false);
      (window.innerWidth < 768 ? mobileButton : expandButton).current?.focus();
    }
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [playerExpanded]);

  function resize(panel, delta) {
    const available = workspace.current.clientWidth;
    setWidths((previous) => {
      const other =
        panel === 'library'
          ? window.innerWidth >= 1100
            ? Math.min(previous.nowPlaying, available * 0.3)
            : 0
          : libraryCollapsed
            ? 80
            : Math.min(previous.library, available * 0.32);
      const max = Math.max(240, Math.min(520, available - other - 380));
      const visible = Math.min(
        previous[panel],
        available * (panel === 'library' ? 0.32 : 0.3),
      );
      return {
        ...previous,
        [panel]: Math.max(240, Math.min(max, visible + delta)),
      };
    });
  }

  function togglePlayer() {
    setLibraryExpanded(false);
    setPlayerExpanded((previous) => !previous);
  }

  function toggleLibrary() {
    setPlayerExpanded(false);
    setLibraryExpanded((previous) => !previous);
  }

  function closePlayer() {
    setPlayerExpanded(false);
    requestAnimationFrame(() => playerExpandButton.current?.focus());
  }

  const librarySize = libraryCollapsed ? '80px' : `min(${widths.library}px, 32%)`;
  return (
    <div className="app-shell flex h-dvh flex-col bg-spotify-black text-spotify-silver">
      <Header
        inert={playerExpanded}
        libraryExpanded={libraryExpanded}
        onToggleLibrary={toggleLibrary}
        mobileButton={mobileButton}
      />
      <div
        ref={workspace}
        className="workspace relative m-2 flex min-h-0 flex-1 gap-2"
        style={{
          '--library-size': librarySize,
          '--now-playing-size': `min(${widths.nowPlaying}px, 30%)`,
        }}
      >
        <div className="hidden w-(--library-size) shrink-0 md:block" />
        <aside
          id="library"
          className={`library-panel absolute inset-y-0 left-0 z-30 overflow-hidden rounded-lg bg-spotify-dark transition-[width,visibility] duration-350 ease-in-out motion-reduce:transition-none ${libraryExpanded ? 'visible w-full' : 'invisible w-0 md:visible md:w-(--library-size)'}`}
          inert={playerExpanded}
          aria-label="Your Library"
        >
          <Sidebar
            expanded={libraryExpanded}
            collapsed={libraryCollapsed}
            onExpand={toggleLibrary}
            onCollapse={() => setLibraryCollapsed((value) => !value)}
            expandButton={expandButton}
            onNavigate={() => setLibraryExpanded(false)}
          />
        </aside>
        {!libraryExpanded && !libraryCollapsed && !playerExpanded && (
          <ResizeHandle
            panel="library"
            value={widths.library}
            onResize={resize}
            className="left-(--library-size) md:block"
          />
        )}
        <ScrollArea
          as="main"
          ref={content}
          className="main-panel @container min-h-0 min-w-0 flex-1"
          inert={libraryExpanded || playerExpanded}
        >
          <CatalogBoundary>
            <Outlet />
          </CatalogBoundary>
        </ScrollArea>

        <div
          className="relative hidden min-w-0 w-(--now-playing-size) shrink-0 min-[1100px]:block"
          inert={libraryExpanded || playerExpanded}
        >
          <ResizeHandle
            panel="nowPlaying"
            value={widths.nowPlaying}
            onResize={resize}
            className="-left-2 min-[1100px]:block"
          />
          <NowPlayingPanel />
        </div>
        <ExpandedPlayer expanded={playerExpanded} onClose={closePlayer} />
      </div>
      {user ? (
        <Player
          expanded={playerExpanded}
          onExpand={togglePlayer}
          expandButton={playerExpandButton}
        />
      ) : (
        <PreviewBanner />
      )}
    </div>
  );
}
