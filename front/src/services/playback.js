export function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

export function createPlaybackState(queue) {
  return {
    queue,
    originalQueue: queue,
    index: -1,
    position: 0,
    playing: false,
    shuffled: false,
    repeat: 'off',
    volume: 70,
    muted: false,
    revision: 0,
    playlistId: null,
  };
}

export class PlaybackSessionStore {
  constructor(storage, accountId) {
    this.storage = storage;
    this.key = `lucasfy.playback.${accountId}`;
    this.previous = '';
  }

  restore(tracks, initialTrackId) {
    const state = createPlaybackState(tracks);
    state.index = tracks.findIndex((track) => track.id === String(initialTrackId));
    try {
      const saved = JSON.parse(this.storage?.getItem(this.key) ?? 'null');
      if (!saved || !Array.isArray(saved.queueIds)) return state;
      const byId = new Map(tracks.map((track) => [track.id, track]));
      const resolve = (ids) => ids.map((id) => byId.get(id)).filter(Boolean);
      const queue = resolve(saved.queueIds);
      const index =
        Number.isInteger(saved.queueIndex) &&
        queue[saved.queueIndex]?.id === saved.trackId
          ? saved.queueIndex
          : queue.findIndex((track) => track.id === saved.trackId);
      if (index < 0) return state;
      const original = resolve(
        Array.isArray(saved.originalQueueIds) ? saved.originalQueueIds : saved.queueIds,
      );
      return {
        ...state,
        queue,
        originalQueue: original.length ? original : queue,
        index,
        position: Math.max(
          0,
          Math.min(queue[index].duration, Number(saved.position) || 0),
        ),
        playing: saved.playing === true,
        shuffled: saved.shuffled === true,
        repeat: ['off', 'all', 'one'].includes(saved.repeat) ? saved.repeat : 'off',
        volume: Number.isFinite(saved.volume)
          ? Math.max(0, Math.min(100, saved.volume))
          : 70,
        muted: saved.muted === true,
        playlistId: typeof saved.playlistId === 'string' ? saved.playlistId : null,
      };
    } catch {
      return state;
    }
  }

  save(state) {
    const track = state.queue[state.index];
    if (!track) return;
    const serialized = JSON.stringify({
      trackId: track.id,
      queueIndex: state.index,
      queueIds: state.queue.map((item) => item.id),
      originalQueueIds: state.originalQueue.map((item) => item.id),
      position: Math.floor(state.position),
      playing: state.playing,
      shuffled: state.shuffled,
      repeat: state.repeat,
      volume: state.volume,
      muted: state.muted,
      playlistId: state.playlistId,
    });
    if (serialized === this.previous) return;
    try {
      this.storage?.setItem(this.key, serialized);
      this.previous = serialized;
    } catch {
      // Playback remains available when browser storage is full or disabled.
    }
  }
}

export class PlaybackEngine {
  constructor(state) {
    this.state = state;
  }

  advance(automatic = false) {
    const state = this.state;
    if (!state.queue.length) return state;
    if (automatic && state.repeat === 'one')
      return { ...state, position: 0, revision: state.revision + 1 };
    const nextIndex = state.index + 1;
    if (automatic && nextIndex >= state.queue.length && state.repeat === 'off') {
      return { ...state, position: state.queue[state.index].duration, playing: false };
    }
    return {
      ...state,
      index: nextIndex % state.queue.length,
      position: 0,
      revision: state.revision + 1,
    };
  }

  transition(action) {
    const state = this.state;
    switch (action.type) {
      case 'restore':
        return action.state;
      case 'load':
        return state.index < 0
          ? {
              ...state,
              queue: action.queue,
              originalQueue: action.queue,
              index: action.queue.findIndex((track) => track.id === action.trackId),
            }
          : state;
      case 'queue-jump':
        if (!Number.isInteger(action.index) || !state.queue[action.index]) return state;
        return {
          ...state,
          index: action.index,
          position: 0,
          playing: true,
          revision: state.revision + 1,
        };
      case 'enqueue-next': {
        if (!action.track) return state;
        const queue = state.queue.filter(
          (track, index) => index <= state.index || track.id !== action.track.id,
        );
        queue.splice(state.index + 1, 0, action.track);
        return {
          ...state,
          queue,
          originalQueue: queue,
          shuffled: false,
          index: Math.max(0, state.index),
        };
      }
      case 'queue-move': {
        const { from, to } = action;
        if (
          !Number.isInteger(from) ||
          !Number.isInteger(to) ||
          from <= state.index ||
          to <= state.index ||
          from >= state.queue.length ||
          to >= state.queue.length ||
          from < 0 ||
          to < 0
        )
          return state;
        const queue = [...state.queue];
        const [track] = queue.splice(from, 1);
        queue.splice(to, 0, track);
        return { ...state, queue, originalQueue: queue, shuffled: false };
      }
      case 'queue-remove': {
        if (
          !Number.isInteger(action.index) ||
          action.index <= state.index ||
          !state.queue[action.index]
        )
          return state;
        const queue = state.queue.filter((_, index) => index !== action.index);
        return { ...state, queue, originalQueue: queue, shuffled: false };
      }
      case 'sync':
        return { ...state, position: action.position };
      case 'pause':
        return { ...state, playing: false };
      case 'ended':
        return this.advance(true);
      case 'select': {
        const originalQueue = action.queue?.length ? action.queue : state.originalQueue;
        const selected = originalQueue.find((track) => track.id === action.track.id);
        if (!selected) return state;
        const queue = state.shuffled
          ? [
              selected,
              ...shuffle(
                originalQueue.filter((track) => track.id !== selected.id),
                action.random,
              ),
            ]
          : originalQueue;
        return {
          ...state,
          queue,
          originalQueue,
          index: queue.findIndex((track) => track.id === selected.id),
          position: 0,
          playing: true,
          playlistId: action.playlistId ?? null,
          revision: state.revision + 1,
        };
      }
      case 'toggle': {
        if (!state.queue.length) return state;
        const index = Math.max(0, state.index);
        const position =
          state.position >= state.queue[index].duration ? 0 : state.position;
        return {
          ...state,
          index,
          position,
          playing: !state.playing,
          revision: state.revision + 1,
        };
      }
      case 'next':
        return this.advance();
      case 'previous':
        return {
          ...state,
          index: state.position > 3 ? state.index : Math.max(0, state.index - 1),
          position: 0,
          revision: state.revision + 1,
        };
      case 'seek': {
        const track = state.queue[state.index];
        return track
          ? { ...state, position: Math.max(0, Math.min(track.duration, action.position)) }
          : state;
      }
      case 'tick': {
        const track = state.queue[state.index];
        if (!state.playing || !track) return state;
        const position = state.position + action.elapsed;
        return position >= track.duration ? this.advance(true) : { ...state, position };
      }
      case 'shuffle': {
        const current = state.queue[state.index];
        const shuffled = !state.shuffled;
        const queue = shuffled
          ? [
              ...(current ? [current] : []),
              ...shuffle(
                state.originalQueue.filter(
                  (_, index) =>
                    index !==
                    state.originalQueue.findIndex((track) => track.id === current?.id),
                ),
                action.random,
              ),
            ]
          : state.originalQueue;
        return {
          ...state,
          shuffled,
          queue,
          index: current ? queue.findIndex((track) => track.id === current.id) : -1,
        };
      }
      case 'repeat':
        return { ...state, repeat: { off: 'all', all: 'one', one: 'off' }[state.repeat] };
      case 'volume':
        return {
          ...state,
          volume: Math.max(0, Math.min(100, action.volume)),
          muted: false,
        };
      case 'mute':
        return { ...state, muted: !state.muted };
      default:
        return state;
    }
  }
}

export function playbackReducer(state, action) {
  return new PlaybackEngine(state).transition(action);
}
