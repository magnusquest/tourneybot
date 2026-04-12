import 'dotenv/config';
import { config } from './config';
import { client } from './bot';
import { registerReadyEvent } from './events/ready';
import { registerInteractionEvent } from './events/interactionCreate';

registerReadyEvent(client);
registerInteractionEvent(client);

client.login(config.discord.token).catch((err) => {
  console.error('[Fatal] Discord login failed:', err);
  process.exit(1);
});
