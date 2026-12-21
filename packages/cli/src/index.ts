import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as p from '@clack/prompts';
import { program } from 'commander';

import { runPrompts } from './prompts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

program
  .name('create-woofer')
  .description('woofer 프로젝트를 빠르게 시작합니다')
  .version('0.1.0')
  .argument('[project-name]', '생성할 프로젝트 이름')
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
    p.log.error(`"${projectName}" 디렉토리가 이미 존재해요.`);
    process.exit(1);
  }

  const spinner = p.spinner();
  spinner.start('파일을 생성하는 중...');

  fs.mkdirSync(targetDir, { recursive: true });

  copyTemplateDir(templateDir, targetDir, { uaScheme, packageName });

  spinner.stop('파일 생성 완료!');

  p.note(
    [
      `cd ${projectName}`,
      'pnpm install',
      'pnpm dev',
    ].join('\n'),
    '다음 단계',
  );

  p.log.info('의존성을 추가해주세요:');
  p.log.info('  pnpm add @woofer/core @woofer/next');

  p.outro('woofer 프로젝트가 준비됐어요!');
}

function copyTemplateDir(
  src: string,
  dest: string,
  vars: Record<string, string>,
): void {
  if (!fs.existsSync(src)) {
    return;
  }

  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    // .template 확장자 제거
    const destName = entry.name.replace(/\.template$/, '');
    const destPath = path.join(dest, destName);

    if (entry.isDirectory()) {
      fs.mkdirSync(destPath, { recursive: true });
      copyTemplateDir(srcPath, destPath, vars);
    } else {
      let content = fs.readFileSync(srcPath, 'utf-8');

      // 템플릿 변수 치환
      for (const [key, value] of Object.entries(vars)) {
        content = content.replaceAll(`{{${key}}}`, value);
      }

      fs.writeFileSync(destPath, content, 'utf-8');
    }
  }
}
