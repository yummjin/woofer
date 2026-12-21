import path from 'node:path';
import { readdir, readFile, writeFile } from 'node:fs/promises';

interface SyncIosInfoPlistOptions {
  projectDir: string;
  appName: string;
  bundleIdentifier: string;
  version: string;
  buildNumber: string;
}

function replacePlistValue(content: string, key: string, value: string): string {
  const pattern = new RegExp(
    `(<key>${key}</key>\\s*<string>)[^<]*(</string>)`,
    'g',
  );
  return content.replace(pattern, `$1${value}$2`);
}

async function readInfoPlist(projectDir: string): Promise<{ plistPath: string; content: string } | null> {
  // 고정 후보 경로들을 순서대로 시도
  const candidates = [
    path.join(projectDir, 'ios', 'Info.plist'),
    path.join(projectDir, 'ios', 'Runner', 'Info.plist'),
  ];

  try {
    const entries = await readdir(path.join(projectDir, 'ios'), { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory() && entry.name.endsWith('.xcodeproj')) continue;
      if (entry.isDirectory()) candidates.push(path.join(projectDir, 'ios', entry.name, 'Info.plist'));
    }
  } catch {
    // Existing candidates still provide the useful failure behavior.
  }

  for (const candidate of candidates) {
    try {
      const buf = await readFile(candidate);
      return { plistPath: candidate, content: buf.toString() };
    } catch {
      // 해당 경로에 없으면 다음 후보 시도
    }
  }

  return null;
}

export async function syncIosInfoPlist(options: SyncIosInfoPlistOptions): Promise<void> {
  const { projectDir, appName, bundleIdentifier, version, buildNumber } = options;

  const result = await readInfoPlist(projectDir);
  if (!result) {
    return;
  }

  let { content } = result;
  const { plistPath } = result;

  content = replacePlistValue(content, 'CFBundleDisplayName', appName);
  content = replacePlistValue(content, 'CFBundleIdentifier', bundleIdentifier);
  content = replacePlistValue(content, 'CFBundleShortVersionString', version);
  content = replacePlistValue(content, 'CFBundleVersion', buildNumber);

  await writeFile(plistPath, content, 'utf-8');
}
