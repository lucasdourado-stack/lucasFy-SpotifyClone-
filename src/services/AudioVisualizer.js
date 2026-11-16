import AudioMotionAnalyzer from 'audiomotion-analyzer';

export class AudioVisualizer {
  static graphs = new WeakMap();

  static graph(media) {
    let graph = this.graphs.get(media);
    if (!graph) {
      const context = new AudioContext();
      const source = context.createMediaElementSource(media);
      source.connect(context.destination);
      graph = { context, source };
      this.graphs.set(media, graph);
    }
    graph.context.resume().catch(() => {});
    return graph;
  }

  static create(container, media) {
    const { context, source } = this.graph(media);
    const colors = getComputedStyle(document.documentElement);
    const analyzer = new AudioMotionAnalyzer(container, {
      audioCtx: context,
      source,
      connectSpeakers: false,
      width: 24,
      height: 20,
      mode: 8,
      minFreq: 100,
      maxFreq: 3200,
      fftSize: 1024,
      maxFPS: 24,
      smoothing: 0.65,
      barSpace: 0.3,
      showScaleX: false,
      showScaleY: false,
      showPeaks: false,
      showBgColor: false,
      overlay: true,
      bgAlpha: 0,
      start: false,
    });
    analyzer.registerGradient('spotify', {
      colorStops: [
        colors.getPropertyValue('--color-spotify-green-bright').trim(),
        colors.getPropertyValue('--color-spotify-green').trim(),
      ],
    });
    analyzer.gradient = 'spotify';
    analyzer.start();
    return analyzer;
  }

  static release(media) {
    const graph = this.graphs.get(media);
    if (!graph) return;
    graph.source.disconnect();
    graph.context.close().catch(() => {});
    this.graphs.delete(media);
  }
}
