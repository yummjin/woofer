import { sync } from './sync/sync';

export { defineConfig } from './config/defineConfig';
export type { WooferConfig } from './config/defineConfig';

const args = process.argv.slice(2);

if (args[0] === 'sync') {
  await sync(process.cwd());
}
