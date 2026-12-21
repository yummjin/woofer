import * as p from '@clack/prompts';

export interface ScaffoldOptions {
  projectName: string;
  framework: 'next';
  uaScheme: string;
  packageName: string;
}

/**
 * Collects scaffold options via interactive prompts.
 * Exits the process if the user cancels (Ctrl+C).
 */
export async function runPrompts(initialName?: string): Promise<ScaffoldOptions> {
  p.intro('create-woofer - WebView shell scaffold');

  const projectName = initialName ?? (await p.text({
    message: 'Project name',
    placeholder: 'my-app',
    validate: (v) => {
      if (!v.trim()) return 'Project name is required';
      if (!/^[a-z0-9-_]+$/i.test(v)) return 'Only letters, numbers, hyphens, and underscores are allowed';
    },
  }));

  if (p.isCancel(projectName)) {
    p.cancel('Cancelled.');
    process.exit(0);
  }

  const framework = await p.select<{ value: 'next'; label: string }[], 'next'>({
    message: 'Select a framework',
    options: [
      { value: 'next', label: 'Next.js 15 (App Router)' },
    ],
  });

  if (p.isCancel(framework)) {
    p.cancel('Cancelled.');
    process.exit(0);
  }

  const packageName = await p.text({
    message: 'Package name',
    placeholder: projectName as string,
    defaultValue: projectName as string,
  });

  if (p.isCancel(packageName)) {
    p.cancel('Cancelled.');
    process.exit(0);
  }

  const uaScheme = await p.text({
    message: 'Native app UA scheme  (e.g. MyApp -> MyAppAndroid / MyAppIOS)',
    placeholder: 'MyApp',
    validate: (v) => {
      if (!v.trim()) return 'UA scheme is required';
    },
  });

  if (p.isCancel(uaScheme)) {
    p.cancel('Cancelled.');
    process.exit(0);
  }

  return {
    projectName: projectName as string,
    framework: framework as 'next',
    packageName: packageName as string,
    uaScheme: uaScheme as string,
  };
}
