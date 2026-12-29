// GET /api/tuning: what's been sent to one device by its code, for live tuning. Kept in the D1 database
// bound as TUNING on the Pages project; until there is one it says so, and the sliders still work. The
// site can only read it (qc-kit's README, tuning).
import { tuningEndpoint } from '@qcfailed/kit/tuning/endpoint';
import { tuning } from '../../src/data/tuning';

export const onRequest = tuningEndpoint(tuning.game);
