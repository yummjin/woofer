'use client';

import { useBridge, useWoofer } from '@woofer-kit/next/react';

export default function Page() {
  const { isInApp, platform } = useWoofer();
  const bridge = useBridge();

  async function handleHaptic() {
    await bridge.call('haptic', 'light');
  }

  async function handleShare() {
    await bridge.call('share', {
      title: 'woofer example',
      url: 'https://github.com/yummjin/woofer',
    });
  }

  async function handleRefreshToken() {
    const ok = await bridge.refreshToken();
    alert(ok ? '토큰 갱신 성공' : '토큰 갱신 실패');
  }

  return (
    <main style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>woofer example</h1>

      <section style={{ marginBottom: '1rem' }}>
        <h2>플랫폼 정보</h2>
        <ul>
          <li>네이티브 앱: {String(isInApp)}</li>
          <li>Android: {String(platform.isAndroid())}</li>
          <li>iOS: {String(platform.isIOS())}</li>
        </ul>
      </section>

      {isInApp && (
        <section>
          <h2>브릿지 명령</h2>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button onClick={handleHaptic}>햅틱 피드백</button>
            <button onClick={handleShare}>공유</button>
            <button onClick={handleRefreshToken}>토큰 갱신</button>
          </div>
        </section>
      )}

      {!isInApp && (
        <p style={{ color: '#888' }}>
          네이티브 앱 웹뷰에서 실행하면 브릿지 기능을 사용할 수 있어요.
        </p>
      )}
    </main>
  );
}
