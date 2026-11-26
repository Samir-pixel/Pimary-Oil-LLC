export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const globalRef = globalThis as unknown as { __tgRetryStarted?: boolean };
    if (globalRef.__tgRetryStarted) return;
    globalRef.__tgRetryStarted = true;

    setInterval(async () => {
      try {
        const { retryFailedTelegramNotifications } = await import('./lib/telegram');
        await retryFailedTelegramNotifications();
      } catch {
        // фоновый повтор не должен прерывать работу сервера
      }
    }, 60_000);

    const { startTelegramBotLoop } = await import('./lib/telegram');
    startTelegramBotLoop();
  }
}
