import type { TuningRules } from '@qcfailed/kit/tuning';
import { z } from 'zod';

// Live tuning (qc-kit's tuning): numbers that can be changed while the game's being played, by a
// slider or from away by the device's code. It's off until somebody switches it on, in the grown-ups'
// menu. To add a dial, add a line: `id` is where its number lives in the data, and its range is in the
// units on the screen. The game has to read that number live (every frame), not copy it at the start.
// Its own schema here (not in schema.ts) so the Pages Function needn't load the game's.

const positive = z.number().positive();

const dialSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  /** A few words on what turning it does. */
  says: z.string(),
  min: z.number(),
  max: z.number(),
  step: positive,
  /** What comes after the number on the screen, with its own space if it wants one. */
  unit: z.string(),
  /** What the data's number is multiplied by to get the one on the screen. */
  times: positive,
});

export const tuningSchema = z.object({
  /** The game's name in the database. One database can serve every game. */
  game: z.string().min(1),
  /** Where the device keeps its code and its changes. */
  storageKey: z.string().min(1),
  /** functions/api/tuning.ts. */
  url: z.string().min(1),
  /** How often it asks for changes while it's on, and the slowest it gets with no answer (s). */
  everyS: positive,
  slowestS: positive,
  /** How many changes it remembers, for undo. */
  keep: z.number().int().min(2),
  /** How long word of a change stays on the screen (s). */
  newsS: positive,
  title: z.string().min(1),
  groups: z.array(z.object({ name: z.string().min(1), dials: z.array(dialSchema) })).min(1),
});

export const tuning = {
  game: 'game-starter',
  storageKey: 'game-starter-tuning',
  url: './api/tuning',
  everyS: 5,
  slowestS: 60,
  keep: 150,
  newsS: 6,
  title: 'Live tuning',
  groups: [
    {
      name: 'Cube',
      dials: [
        {
          id: 'cube.spinRadPerS',
          name: 'Spin speed',
          says: 'How fast the cube turns',
          unit: '\u00b0/s',
          times: 180 / Math.PI,
          min: 0,
          max: 360,
          step: 1,
        },
      ],
    },
  ],
} satisfies z.input<typeof tuningSchema> & TuningRules;
