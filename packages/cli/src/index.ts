import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as p from '@clack/prompts';
import { program } from 'commander';

import { runPrompts } from './prompts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

program
  .name('create-woofer')
  .description('Scaffold a new woofer WebView shell project')
  .version('0.1.0')
  .argument('[project-name]', 'Name of the project to create')
  .action(async (projectName?: string) => {
    const options = await runPrompts(projectName);
    await scaffold(options);
  });

program.parse();

interface ScaffoldOptions {
  projectName: string;
  framework: 'next';
  uaScheme: string;
  packageName: string;
}

async function scaffold(options: ScaffoldOptions): Promise<void> {
  const { projectName, framework, uaScheme, packageName } = options;

  const targetDir = path.resolve(process.cwd(), projectName);
  const templateDir = path.join(__dirname, 'templates', framework);

  if (fs.existsSync(targetDir)) {
    p.log.error(`Directory "${projectName}" already exists.`);
    process.exit(1);
  }

  const spinner = p.spinner();
  spinner.start('Scaffolding project...');

  fs.mkdirSync(targetDir, { recursive: true });
  copyTemplateDir(templateDir, targetDir, { uaScheme, packageName });

  spinner.stop('Done!');

  p.note(
    [`cd ${projectName}`, 'pnpm install', 'pnpm dev'].join('\n'),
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
    const destName = entry.name.replace(/\.template$/, '');
    const destPath = path.join(dest, destName);

    if (entry.isDirectory()) {
      fs.mkdirSync(destPath, { recursive: true });
      copyTemplateDir(srcPath, destPath, vars);
    } else {
      let content = fs.readFileSync(srcPath, 'utf-8');
      for (const [key, value] of Object.entries(vars)) {
        content = content.replaceAll(`{{${key}}}`, value);
      }
      fs.writeFileSync(destPath, content, 'utf-8');
    }
  }
}
