import * as bcrypt from 'bcrypt';
import { PrismaClient, Role, BookCopyStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Create Users
  const hashedPassword = await bcrypt.hash('password123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@library.com' },
    update: {},
    create: {
      email: 'admin@library.com',
      name: 'Admin User',
      password: hashedPassword,
      role: Role.ADMIN,
    },
  });
  console.log(`✅ Created admin: ${admin.email}`);

  const librarian = await prisma.user.upsert({
    where: { email: 'librarian@library.com' },
    update: {},
    create: {
      email: 'librarian@library.com',
      name: 'Librarian User',
      password: hashedPassword,
      role: Role.LIBRARIAN,
    },
  });
  console.log(`✅ Created librarian: ${librarian.email}`);

  const student1 = await prisma.user.upsert({
    where: { email: 'student1@library.com' },
    update: {},
    create: {
      email: 'student1@library.com',
      name: 'John Student',
      password: hashedPassword,
      role: Role.STUDENT,
    },
  });
  console.log(`✅ Created student: ${student1.email}`);

  const student2 = await prisma.user.upsert({
    where: { email: 'student2@library.com' },
    update: {},
    create: {
      email: 'student2@library.com',
      name: 'Jane Student',
      password: hashedPassword,
      role: Role.STUDENT,
    },
  });
  console.log(`✅ Created student: ${student2.email}`);

  // Create Books
  const books = [
    {
      title: 'Clean Code',
      author: 'Robert C. Martin',
      isbn: '978-0132350884',
      category: 'Programming',
    },
    {
      title: 'The Pragmatic Programmer',
      author: 'David Thomas, Andrew Hunt',
      isbn: '978-0135957059',
      category: 'Programming',
    },
    {
      title: 'Design Patterns',
      author: 'Gang of Four',
      isbn: '978-0201633610',
      category: 'Software Engineering',
    },
    {
      title: 'Introduction to Algorithms',
      author: 'Thomas H. Cormen',
      isbn: '978-0262033848',
      category: 'Computer Science',
    },
    {
      title: 'Structure and Interpretation of Computer Programs',
      author: 'Harold Abelson',
      isbn: '978-0262510875',
      category: 'Computer Science',
    },
  ];

  for (const bookData of books) {
    const book = await prisma.book.upsert({
      where: { isbn: bookData.isbn },
      update: {},
      create: bookData,
    });
    console.log(`✅ Created book: ${book.title}`);

    // Create 3 copies for each book
    const existingCopies = await prisma.bookCopy.count({
      where: { bookId: book.id },
    });

    if (existingCopies === 0) {
      await prisma.bookCopy.createMany({
        data: Array.from({ length: 3 }, () => ({
          bookId: book.id,
          status: BookCopyStatus.AVAILABLE,
        })),
      });
      console.log(`  📚 Created 3 copies for "${book.title}"`);
    }
  }

  console.log('\n🎉 Seed completed successfully!');
  console.log('\n📋 Test credentials:');
  console.log('  Admin:     admin@library.com / password123');
  console.log('  Librarian: librarian@library.com / password123');
  console.log('  Student:   student1@library.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
