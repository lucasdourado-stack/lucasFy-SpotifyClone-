import ScrollArea from '../shared/ScrollArea';
import { useAuth } from '../../contexts/AuthContext';
import { useCatalog } from '../../contexts/CatalogContext';
import { useLibrary } from '../../contexts/LibraryContext';

import iconShow from '../../assets/IconShow.png';
import iconHide from '../../assets/IconHide.png';
import LibraryPlaylistCard from './LibraryPlaylistCard';
import CatalogSkeleton from '../shared/CatalogSkeleton';
import IconButton from '../shared/IconButton';

import LibraryEmptyState from './LibraryEmptyState';

export default function Sidebar({
  expanded,
  collapsed,
  onExpand,
  onCollapse,
  expandButton,
  onNavigate,
}) {
  const { loading } = useCatalog();
  const { user } = useAuth();
  const { playlists, openCreate } = useLibrary();
  const compact = collapsed && !expanded;
  return (
    <div
      className={`flex h-full flex-col gap-6 font-bold ${compact ? 'px-2 py-3' : 'min-w-[230px] p-4 min-[1100px]:p-6'}`}
    >
      <div
        className={`flex min-h-7 items-center gap-2 ${compact ? 'justify-center' : ''}`}
      >
        {!expanded && (
          <IconButton
            onClick={onCollapse}
            aria-label={collapsed ? 'Show library labels' : 'Collapse library labels'}
          >
            <img src={collapsed ? iconShow : iconHide} alt="" className="size-6" />
          </IconButton>
        )}
        {!compact && (
          <h1 className="flex-1 whitespace-nowrap text-sm text-spotify-silver min-[1100px]:text-base">
            Your Library
          </h1>
        )}
        {!compact && (
          <IconButton
            aria-label="Create playlist"
            onClick={() => {
              onNavigate();
              openCreate();
            }}
          >
            +
          </IconButton>
        )}
        {!compact && user && (
          <IconButton
            ref={expandButton}
            onClick={onExpand}
            aria-expanded={expanded}
            aria-controls="library"
            aria-label={expanded ? 'Restore library' : 'Expand library'}
            title={expanded ? 'Restore library' : 'Expand library'}
          >
            <svg
              viewBox="0 0 24 24"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d={expanded ? 'M19 5 5 19M5 9v10h10' : 'M5 19 19 5M9 5h10v10'} />
            </svg>
          </IconButton>
        )}
      </div>
      <ScrollArea
        className={`min-h-0 flex-1 ${expanded ? 'grid grid-cols-2 content-start gap-3 md:grid-cols-[repeat(auto-fill,minmax(160px,208px))] md:gap-5' : ''}`}
      >
        {loading ? (
          <CatalogSkeleton compact />
        ) : playlists.length ? (
          playlists.map((playlist) => (
            <LibraryPlaylistCard
              key={playlist.id}
              playlist={playlist}
              expanded={expanded}
              collapsed={compact}
              onNavigate={onNavigate}
            />
          ))
        ) : (
          !compact && (
            <div className={expanded ? 'col-span-full' : ''}>
              <LibraryEmptyState
                user={user}
                onCreate={() => {
                  onNavigate();
                  openCreate();
                }}
              />
            </div>
          )
        )}
      </ScrollArea>
    </div>
  );
}
