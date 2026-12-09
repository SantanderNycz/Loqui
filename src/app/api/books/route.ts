import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { createBookSchema } from "@/lib/validation";
import { FREE_BOOK_LIMIT } from "@/lib/plans";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const parsed = createBookSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { plan: true },
  });
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  // Enforce the free-plan library limit server-side (the client gate is only UX).
  if (user.plan === "free") {
    const count = await prisma.book.count({
      where: { userId: session.userId },
    });
    if (count >= FREE_BOOK_LIMIT) {
      return NextResponse.json({ error: "limit" }, { status: 403 });
    }
  }

  const { title, author, format, chapters } = parsed.data;
  const book = await prisma.book.create({
    data: {
      userId: session.userId,
      title,
      author: author || null,
      format,
      chapters: JSON.stringify(chapters),
      chapterCount: chapters.length,
    },
    select: { id: true },
  });

  return NextResponse.json({ id: book.id });
}
