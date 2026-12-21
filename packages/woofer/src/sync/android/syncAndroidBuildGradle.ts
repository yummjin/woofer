import path from 'node:path';
import { readFile, writeFile } from 'node:fs/promises';

interface SyncAndroidBuildGradleOptions {
  projectDir: string;
  applicationId: string;
  versionCode: number;
  versionName: string;
}

export async function syncAndroidBuildGradle(options: SyncAndroidBuildGradleOptions): Promise<void> {
  const { projectDir, applicationId, versionCode, versionName } = options;
  const gradlePath = path.join(projectDir, 'android', 'app', 'build.gradle.kts');

  const buf = await readFile(gradlePath);
  let content = buf.toString();

  content = content.replace(
    /applicationId\s*=\s*"[^"]*"/g,
    `applicationId = "${applicationId}"`,
  );
  content = content.replace(
    /versionCode\s*=\s*\d+/g,
    `versionCode = ${versionCode}`,
  );
  content = content.replace(
    /versionName\s*=\s*"[^"]*"/g,
    `versionName = "${versionName}"`,
  );

  await writeFile(gradlePath, content, 'utf-8');
}
