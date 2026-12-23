import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as p from '@clack/prompts';

import { runPrompts } from './prompts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const args = process.argv.slice(2);

if (args[0] === '--version' || args[0] === '-v') {
  console.log('0.1.0');
  process.exit(0);
}

if (args[0] === '--help' || args[0] === '-h') {
  console.log('Usage: create-woofer [project-name]');
  process.exit(0);
}

const projectName = args[0] && !args[0].startsWith('-') ? args[0] : undefined;

(async () => {
  const options = await runPrompts(projectName);
  await scaffold(options);
})();

interface ScaffoldOptions {
  projectName: string;
  framework: 'next';
  uaScheme: string;
  packageName: string;
  webUrl: string;
}

async function scaffold(options: ScaffoldOptions): Promise<void> {
  const { projectName, framework, uaScheme, packageName, webUrl } = options;

  const targetDir = path.resolve(process.cwd(), projectName);
  const rootTemplateDir = path.join(__dirname, 'templates', 'root');
  const webTemplateDir = path.join(__dirname, 'templates', framework);
  const nativeTemplateDir = path.join(__dirname, 'templates', 'native');

  if (fs.existsSync(targetDir)) {
    p.log.error(`Directory "${projectName}" already exists.`);
    process.exit(1);
  }

  const spinner = p.spinner();
  spinner.start('Scaffolding project...');

  fs.mkdirSync(targetDir, { recursive: true });
  const packagePath = packageName.replaceAll('.', '/');
  const webHost = new URL(webUrl).hostname;
  const vars = { uaScheme, packageName, packagePath, projectName, webUrl, webHost };

  copyTemplateDir(rootTemplateDir, targetDir, vars);
  copyTemplateDir(webTemplateDir, path.join(targetDir, 'web'), vars);
  copyTemplateDir(nativeTemplateDir, targetDir, vars);

  spinner.stop('Done!');

  p.note(
    [
      `cd ${projectName}`,
      '',
      '# Install web dependencies:',
      'cd web && pnpm install',
      '',
      '# After adding assets/icon.png and assets/splash.png:',
      'woofer sync',
    ].join('\n'),
    'Next steps',
  );

  p.outro('Your woofer project is ready!');
}

function copyTemplateDir(
  src: string,
  dest: string,
  vars: Record<string, string>,
): void {
  if (!fs.existsSync(src)) {
    return;
  }

  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destName = entry.name
      .replace(/\.template$/, '')
      .replaceAll('{{projectName}}', vars.projectName)
      .replaceAll('{{packageName}}', vars.packageName)
      .replaceAll('{{packagePath}}', vars.packagePath);
    const destPath = path.join(dest, destName);

    if (entry.isDirectory()) {
      fs.mkdirSync(destPath, { recursive: true });
      copyTemplateDir(srcPath, destPath, vars);
    } else {
      if (srcPath.endsWith('.template')) {
        let content = fs.readFileSync(srcPath, 'utf-8');
        for (const [key, value] of Object.entries(vars)) {
          content = content.replaceAll(`{{${key}}}`, value);
        }
        fs.writeFileSync(destPath, content, 'utf-8');
      } else {
        fs.copyFileSync(srcPath, destPath);
      }
    }
  }
}
