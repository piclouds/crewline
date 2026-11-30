import { Logger } from '@nestjs/common';
import { createApp } from './app.js';
import { loadApiConfig } from './config.js';

// Config is validated before Nest starts so a bad environment fails fast with a readable list.
const config = loadApiConfig();
const app = await createApp(config);
await app.listen(config.API_PORT);
new Logger('Bootstrap').log(`API listening on :${config.API_PORT}`);
