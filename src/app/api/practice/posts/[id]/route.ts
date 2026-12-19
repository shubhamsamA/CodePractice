import { NextResponse } from 'next/server';

const posts: Record<string, { id: number; title: string; body: string }> = {
  '1': {
    id: 1,
    title: 'Build reliable interfaces',
    body: 'Small components and clear loading states make applications easier to use.',
  },
  '2': {
    id: 2,
    title: 'Practice async workflows',
    body: 'Handle success, failure, and cleanup when data is loaded asynchronously.',
  },
  '3': {
    id: 3,
    title: 'Keep state predictable',
    body: 'Update state immutably and derive the interface from the latest state.',
  },
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await new Promise((resolve) => setTimeout(resolve, 250));

  const { id } = await params;
  const post = posts[id];

  if (!post) {
    return NextResponse.json({ message: 'Post not found' }, { status: 404 });
  }

  return NextResponse.json(post);
}
