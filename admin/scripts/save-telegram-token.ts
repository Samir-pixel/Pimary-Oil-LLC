import 'dotenv/config';
import { prisma } from '../src/lib/prisma';
import { encryptSecret } from '../src/lib/crypto';

async function main() {
  const token = (await new Promise<string>((resolve, reject) => {
    const chunks: Buffer[] = [];
    process.stdin.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
    process.stdin.on('end', () => resolve(Buffer.concat(chunks).toString('utf8').trim()));
    process.stdin.on('error', reject);
  }));

  if (!/^\d{5,}:[A-Za-z0-9_-]{20,}$/.test(token)) {
    console.error('Токен не похож на токен BotFather');
    process.exit(1);
  }

  const me = await fetch(`https://api.telegram.org/bot${token}/getMe`);
  const meData = (await me.json()) as { ok?: boolean; result?: { username?: string }; description?: string };
  if (!meData.ok) {
    console.error('Telegram не принял токен:', meData.description || me.status);
    process.exit(1);
  }

  const encrypted = encryptSecret(token);
  await prisma.siteSetting.upsert({
    where: { key: 'telegram_bot_token_enc' },
    update: { value: encrypted, group: 'telegram' },
    create: { key: 'telegram_bot_token_enc', value: encrypted, group: 'telegram', label: 'Токен бота' },
  });
  await prisma.siteSetting.upsert({
    where: { key: 'telegram_enabled' },
    update: { value: 'true', group: 'telegram' },
    create: { key: 'telegram_enabled', value: 'true', group: 'telegram' },
  });

  console.log('Токен сохранён в зашифрованном виде. Бот: @' + (meData.result?.username || 'unknown'));
  await prisma.$disconnect();
}

main().catch(async (err) => {
  console.error(err instanceof Error ? err.message : err);
  await prisma.$disconnect();
  process.exit(1);
});
