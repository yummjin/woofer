import path from 'node:path';
import { readFile, writeFile } from 'node:fs/promises';

interface SyncAndroidStringsOptions {
  projectDir: string;
  appName: string;
}

export async function syncAndroidStrings(options: SyncAndroidStringsOptions): Promise<void> {
  const { projectDir, appName } = options;
  const stringsPath = path.join(projectDir, 'android', 'app', 'src', 'main', 'res', 'values', 'strings.xml');

  const buf = await readFile(stringsPath);
  const content = buf.toString().replace(
    /<string name="app_name">[^<]*<\/string>/g,
    `<string name="app_name">${appName}</string>`,
  );

  await writeFile(stringsPath, content, 'utf-8');
}
