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
      case 'load':
        return state.index < 0
          ? {
              ...state,
              queue: action.queue,
              originalQueue: action.queue,
              index: action.queue.findIndex((track) => track.id === action.trackId),
            }
          : state;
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
                state.originalQueue.filter((track) => track.id !== current?.id),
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
