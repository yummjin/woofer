import type { Metadata } from 'next';
import { WooferProvider } from '@woofer-kit/next/react';

export const metadata: Metadata = {
  title: 'woofer example',
  description: 'woofer with-next example',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <WooferProvider
          config={{
            userAgentPattern: 'MyApp(Android|IOS)',
            bridgeConfig: { timeout: 10_000 },
          }}
        >
          {children}
        </WooferProvider>
      </body>
    </html>
  );
}
