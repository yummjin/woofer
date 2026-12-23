import { sync } from './sync/sync';

export { defineConfig } from './config/defineConfig';
export type { WooferConfig } from './config/defineConfig';

export { BridgeClient } from './bridge/BridgeClient';
export type { BridgeCallback, BridgeCommand, NativeBridge, WooferBridgeConfig } from './bridge/types';

export { platform } from './platform/detect';

export { buildDeeplink, parseDeeplink } from './deeplink/parser';
export type { DeeplinkResult } from './deeplink/parser';

export type { WooferSessionStore } from './session/types';

const args = process.argv.slice(2);

if (args[0] === 'sync') {
  await sync(process.cwd());
}
