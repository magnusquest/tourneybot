import { Client, Events } from 'discord.js';

export function registerReadyEvent(client: Client): void {
  client.once(Events.ClientReady, (c) => {
    console.log(`[Bot] Ready as ${c.user.tag}`);
  });
}
