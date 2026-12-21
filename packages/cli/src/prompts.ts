import * as p from '@clack/prompts';

export interface ScaffoldOptions {
  projectName: string;
  framework: 'next';
  uaScheme: string;
  packageName: string;
}

/**
 * 대화형 프롬프트로 scaffold 옵션을 수집합니다.
 * 사용자가 취소(Ctrl+C)하면 프로세스를 종료합니다.
 */
export async function runPrompts(initialName?: string): Promise<ScaffoldOptions> {
  p.intro('create-woofer — WebView shell scaffold');

  const projectName = initialName ?? (await p.text({
    message: '프로젝트 이름을 입력하세요',
    placeholder: 'my-app',
    validate: (v) => {
      if (!v.trim()) return '프로젝트 이름을 입력해주세요';
      if (!/^[a-z0-9-_]+$/i.test(v)) return '영문, 숫자, 하이픈, 언더스코어만 사용할 수 있어요';
    },
  }));

  if (p.isCancel(projectName)) {
    p.cancel('취소됐어요.');
    process.exit(0);
  }

  // 현재는 Next.js만 지원하므로 select 대신 고정값 사용
  const framework = await p.select<{ value: 'next'; label: string }[], 'next'>({
    message: '프레임워크를 선택하세요',
    options: [
      { value: 'next', label: 'Next.js 15 (App Router)' },
    ],
  });

  if (p.isCancel(framework)) {
    p.cancel('취소됐어요.');
    process.exit(0);
  }

  const packageName = await p.text({
    message: '패키지 이름을 입력하세요',
    placeholder: projectName as string,
    defaultValue: projectName as string,
  });

  if (p.isCancel(packageName)) {
    p.cancel('취소됐어요.');
    process.exit(0);
  }

  const uaScheme = await p.text({
    message: '네이티브 앱 UA 스킴을 입력하세요 (예: MyApp → MyAppAndroid / MyAppIOS)',
    placeholder: 'MyApp',
    validate: (v) => {
      if (!v.trim()) return 'UA 스킴을 입력해주세요';
    },
  });

  if (p.isCancel(uaScheme)) {
    p.cancel('취소됐어요.');
    process.exit(0);
  }

  return {
    projectName: projectName as string,
    framework: framework as 'next',
    packageName: packageName as string,
    uaScheme: uaScheme as string,
  };
}
