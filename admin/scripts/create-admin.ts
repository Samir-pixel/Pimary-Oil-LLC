import bcrypt from 'bcryptjs';
import { prisma } from '../src/lib/prisma';

async function main() {
  const args = process.argv.slice(2);
  const login = (args[0] || process.env.INITIAL_ADMIN_LOGIN || 'admin').trim().toLowerCase();
  const password = args[1] || process.env.INITIAL_ADMIN_PASSWORD;
  const name = args[2] || process.env.INITIAL_ADMIN_NAME || 'Администратор';

  if (!password || password.length < 6) {
    console.error(
      'Укажите пароль не короче 6 символов:\n  npm run admin:create -- <логин> <пароль> ["Имя"]'
    );
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const admin = await prisma.adminUser.upsert({
    where: { login },
    update: { passwordHash, name, isActive: true },
    create: { login, passwordHash, name, role: 'OWNER', isActive: true },
  });

  console.log(`Администратор готов: логин "${admin.login}", имя "${admin.name}", роль "${admin.role}"`);
}

main()
  .catch((err) => {
    console.error('Ошибка создания администратора:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
