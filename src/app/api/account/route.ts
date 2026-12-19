import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { Prisma } from "@/generated/prisma/client";
import type { Question, UserProgress } from "@/lib/types";
import { getPrismaClient } from "@/lib/prisma";

const MAX_BODY_BYTES = 1_000_000;
const MAX_CUSTOM_QUESTIONS = 100;
const MAX_PROGRESS_ENTRIES = 1_000;
const codeLanguages = new Set([
  "javascript",
  "typescript",
  "python",
  "cpp",
  "java",
  "go",
  "rust",
  "react",
  "html",
  "css",
]);
const progressStatuses = new Set(["not-started", "in-progress", "completed", "failed"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringRecord(value: unknown): value is Record<string, string> {
  return isRecord(value) &&
    Object.entries(value).every(([key, entry]) => codeLanguages.has(key) && typeof entry === "string");
}

function isLanguageFileCode(value: unknown): boolean {
  return isRecord(value) && Object.entries(value).every(([language, files]) =>
    codeLanguages.has(language) &&
    isRecord(files) &&
    Object.keys(files).length <= 100 &&
    Object.entries(files).every(([fileId, code]) =>
      fileId.length > 0 &&
      fileId.length <= 200 &&
      typeof code === "string" &&
      code.length <= 100_000
    )
  );
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === "string");
}

function isQuestionCodeFiles(value: unknown): boolean {
  return Array.isArray(value) &&
    value.length <= 100 &&
    value.every((file) =>
      isRecord(file) &&
      typeof file.id === "string" &&
      file.id.length > 0 &&
      file.id.length <= 200 &&
      typeof file.purpose === "string" &&
      file.purpose.length <= 500
    );
}

function isQuestion(value: unknown): value is Question {
  if (!isRecord(value)) return false;
  if (
    typeof value.id !== "string" ||
    value.id.length > 200 ||
    typeof value.title !== "string" ||
    value.title.length > 200 ||
    typeof value.description !== "string" ||
    value.description.length > 10_000 ||
    typeof value.category !== "string" ||
    !["easy", "medium", "hard"].includes(String(value.difficulty)) ||
    value.isCustom !== true ||
    !isStringArray(value.tags) ||
    !isStringRecord(value.starterCode) ||
    !isStringRecord(value.solution) ||
    !isStringArray(value.hints) ||
    value.hints.length > 50 ||
    (value.problemStatement !== undefined &&
      (typeof value.problemStatement !== "string" || value.problemStatement.length > 10_000)) ||
    (value.designModel !== undefined &&
      (typeof value.designModel !== "string" || value.designModel.length > 1_000)) ||
    (value.reviewChecklist !== undefined &&
      (!isStringArray(value.reviewChecklist) ||
        value.reviewChecklist.length > 100 ||
        value.reviewChecklist.some((requirement) => requirement.length > 500))) ||
    (value.assumptions !== undefined &&
      (!isStringArray(value.assumptions) ||
        value.assumptions.length > 50 ||
        value.assumptions.some((assumption) => assumption.length > 1_000))) ||
    (value.followUpQuestions !== undefined &&
      (!isStringArray(value.followUpQuestions) ||
        value.followUpQuestions.length > 50 ||
        value.followUpQuestions.some((question) => question.length > 1_000))) ||
    (value.codeFiles !== undefined && !isQuestionCodeFiles(value.codeFiles)) ||
    typeof value.createdAt !== "string" ||
    typeof value.updatedAt !== "string" ||
    !Array.isArray(value.testCases) ||
    value.testCases.length > 100
  ) {
    return false;
  }

  return value.testCases.every((testCase) =>
    isRecord(testCase) &&
    typeof testCase.id === "string" &&
    typeof testCase.input === "string" &&
    typeof testCase.expectedOutput === "string" &&
    (testCase.description === undefined || typeof testCase.description === "string") &&
    (testCase.isHidden === undefined || typeof testCase.isHidden === "boolean")
  );
}

function isQuestionArray(value: unknown): value is Question[] {
  return Array.isArray(value) &&
    value.length <= MAX_CUSTOM_QUESTIONS &&
    value.every(isQuestion) &&
    new Set(value.map((question) => question.id)).size === value.length;
}

function isProgressMap(value: unknown): value is Record<string, UserProgress> {
  if (!isRecord(value) || Object.keys(value).length > MAX_PROGRESS_ENTRIES) return false;

  return Object.entries(value).every(([questionId, entry]) =>
    isRecord(entry) &&
    entry.questionId === questionId &&
    typeof entry.status === "string" &&
    progressStatuses.has(entry.status) &&
    isStringRecord(entry.code) &&
    (entry.fileCode === undefined || isLanguageFileCode(entry.fileCode)) &&
    Number.isInteger(entry.attempts) &&
    Number(entry.attempts) >= 0 &&
    (entry.reviewedRequirements === undefined ||
      (Array.isArray(entry.reviewedRequirements) &&
        entry.reviewedRequirements.length <= 100 &&
        entry.reviewedRequirements.every((requirement) =>
          typeof requirement === "string" && requirement.length <= 500
        ))) &&
    (entry.completedAt === undefined || typeof entry.completedAt === "string") &&
    (entry.bestTime === undefined || (typeof entry.bestTime === "number" && Number.isFinite(entry.bestTime)))
  );
}

async function getAccountContext() {
  if (!process.env.CLERK_SECRET_KEY || !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return { response: NextResponse.json({ error: "Clerk authentication is not configured." }, { status: 503 }) };
  }

  const { userId } = await auth();
  if (!userId) {
    return { response: NextResponse.json({ error: "Sign in to access account data." }, { status: 401 }) };
  }

  const clerkUser = await currentUser();
  const name = [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(" ");

  return {
    userId,
    profile: {
      ...(name ? { name } : {}),
      ...(clerkUser?.primaryEmailAddress?.emailAddress
        ? { email: clerkUser.primaryEmailAddress.emailAddress }
        : {}),
      ...(clerkUser?.imageUrl ? { imageUrl: clerkUser.imageUrl } : {}),
    },
  };
}

function readStoredData(customQuestions: unknown, progress: unknown) {
  if (!isQuestionArray(customQuestions) || !isProgressMap(progress)) {
    throw new Error("Stored account data is invalid.");
  }
  return { customQuestions, progress };
}

export async function GET() {
  try {
    const context = await getAccountContext();
    if ("response" in context) return context.response;

    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ error: "Neon database is not configured." }, { status: 503 });
    }

    const prisma = getPrismaClient();
    const existing = await prisma.user.findUnique({ where: { clerkId: context.userId } });
    const account = await prisma.user.upsert({
      where: { clerkId: context.userId },
      create: {
        clerkId: context.userId,
        ...context.profile,
      },
      update: context.profile,
    });
    const data = readStoredData(account.customQuestions, account.progress);

    return NextResponse.json({ ...data, isNew: !existing });
  } catch (error) {
    console.error("GET /api/account failed", error);
    return NextResponse.json({ error: "Unable to load account data." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const context = await getAccountContext();
    if ("response" in context) return context.response;

    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ error: "Neon database is not configured." }, { status: 503 });
    }
    const prisma = getPrismaClient();

    const contentLength = Number(request.headers.get("content-length") ?? 0);
    if (contentLength > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "Account data exceeds the 1 MB limit." }, { status: 413 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
    }

    if (
      !isRecord(body) ||
      !isQuestionArray(body.customQuestions) ||
      !isProgressMap(body.progress) ||
      new TextEncoder().encode(JSON.stringify(body)).byteLength > MAX_BODY_BYTES
    ) {
      return NextResponse.json({ error: "Account data is invalid or exceeds the 1 MB limit." }, { status: 400 });
    }

    const customQuestions = body.customQuestions.map((question) => ({
      ...question,
      authorId: context.userId,
    }));
    const customQuestionsJson = JSON.parse(JSON.stringify(customQuestions)) as Prisma.InputJsonValue;
    const progressJson = JSON.parse(JSON.stringify(body.progress)) as Prisma.InputJsonValue;

    await prisma.user.upsert({
      where: { clerkId: context.userId },
      create: {
        clerkId: context.userId,
        ...context.profile,
        customQuestions: customQuestionsJson,
        progress: progressJson,
      },
      update: {
        ...context.profile,
        customQuestions: customQuestionsJson,
        progress: progressJson,
      },
    });

    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error("PUT /api/account failed", error);
    return NextResponse.json({ error: "Unable to save account data." }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const context = await getAccountContext();
    if ("response" in context) return context.response;

    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ error: "Neon database is not configured." }, { status: 503 });
    }

    const prisma = getPrismaClient();
    await prisma.user.update({
      where: { clerkId: context.userId },
      data: { customQuestions: [], progress: {} },
    });

    return NextResponse.json({ cleared: true });
  } catch (error) {
    console.error("DELETE /api/account failed", error);
    return NextResponse.json({ error: "Unable to clear account data." }, { status: 500 });
  }
}
