import { Logger } from '@nestjs/common';
import { loadWorkerConfig } from './config.js';
import { createWorker } from './worker.js';

// Config is validated before Nest starts so a bad environment fails fast with a readable list.
const config = loadWorkerConfig();
await createWorker(config);
new Logger('Bootstrap').log('Worker ready');
