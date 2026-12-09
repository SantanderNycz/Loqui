// Dev helper: insert a demo book for an existing user.
// Usage: node scripts/seed-dev.mjs user@example.com
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const email = process.argv[2] ?? "test@loqui.local";

const chapters = [
  {
    title: "Chapter 1 — The Beginning",
    sentences: [
      "This is the first sentence of the demo book.",
      "Loqui reads each sentence aloud and highlights it as it goes.",
      "You can click any sentence to start listening from there.",
    ],
  },
  {
    title: "Chapter 2 — The Journey",
    sentences: [
      "The second chapter continues the story.",
      "Use the controls to change the speed or the voice.",
      "Your progress is saved automatically.",
    ],
  },
];

const user = await prisma.user.findUnique({ where: { email } });
if (!user) {
  console.error(`No user with email ${email}. Register first.`);
  process.exit(1);
}

const book = await prisma.book.create({
  data: {
    userId: user.id,
    title: "Demo Audiobook",
    author: "Loqui",
    format: "txt",
    chapters: JSON.stringify(chapters),
    chapterCount: chapters.length,
  },
  select: { id: true },
});

console.log("Created book", book.id, "for", email);
await prisma.$disconnect();
