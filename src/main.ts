import { mountDebugMenu } from '@qcfailed/kit/debug-menu';
import { buildLabel } from '@qcfailed/kit/logs';
import { startLogger } from '@qcfailed/kit/logs/browser';
import { FrameRecorder } from '@qcfailed/kit/perf';
import { mountTuning } from '@qcfailed/kit/tuning/browser';
import { newGame, step } from './core/state';
import { loadGameData } from './data';
import { DemoView } from './view/scene';

// Bad data throws here, at startup, with every problem listed.
const data = loadGameData();
const host = document.getElementById('app');
if (!host) throw new Error('Missing #app');

// The playtest log (qc-kit): kept on this device, JS errors logged by themselves, sent home from the
// grown-ups' menu (a pattern of corner taps, data.logs.gesture; never a button). Log what you'd
// want to read after a playtest you didn't watch: logger.log('area.what', { …plain values }).
const build = buildLabel(import.meta.env.VITE_BRANCH, import.meta.env.VITE_COMMIT);
const screen = 'demo';
const logger = await startLogger({
  dbName: data.logs.dbName,
  keepEvents: data.logs.keepEvents,
  build,
  screen: () => screen,
});
// The frame rate, per screen, in the log.
const recorder = new FrameRecorder(logger, data.logs.recorder);

// Live tuning (qc-kit): numbers changed while it's played, by a slider or from away by the device's
// code (src/data/tuning.ts lists them). Off until it's switched on, in the menu below or, once the game
// has a Settings screen, with a switch there: `tuning.on = true`.
const tuning = mountTuning({
  root: document.body,
  data,
  rules: data.tuning,
  logger,
  storageKey: data.tuning.storageKey,
  send: async () => {
    const sent = await menu.send();
    return sent.ok ? `Sent. The log's code is ${sent.code}` : `Couldn't send: ${sent.error}`;
  },
});

const menu = mountDebugMenu({
  root: document.body,
  logger,
  build,
  upload: data.logs.upload,
  filePrefix: data.logs.filePrefix,
  gesture: data.logs.gesture,
  sections: [
    {
      title: 'Live tuning',
      note: `Changes the game while it runs, on this device only. Its code is ${tuning.name}.`,
      items: [
        {
          label: 'Switch on or off',
          run: (say) => {
            tuning.on = !tuning.on;
            say(tuning.on ? `Live tuning is on. The code is ${tuning.name}` : 'Live tuning is off');
          },
        },
        {
          label: 'Open the sliders',
          run: () => {
            tuning.on = true;
            menu.close();
            tuning.open();
          },
        },
      ],
    },
  ],
  beforeExport: () => {
    recorder.flush();
  },
});

const view = new DemoView(host, data);
let state = newGame('demo');
let last = performance.now();
let ready = false;

window.addEventListener('resize', () => {
  view.resize();
});

function frame(now: number): void {
  const frameMs = now - last;
  state = step(state, frameMs / 1000, data);
  last = now;
  view.render(state);
  recorder.frame(frameMs, screen, view.pixelRatio);
  // Test hook: set once the first frame is drawn (e2e/app.spec.ts waits for it).
  if (!ready) {
    ready = true;
    document.body.dataset['view'] = 'ready';
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
