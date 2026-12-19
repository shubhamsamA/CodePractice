import { NextResponse } from 'next/server';

const users = [
  {
    id: 1,
    firstName: 'Avery',
    lastName: 'Johnson',
    name: 'Avery Johnson',
    email: 'avery.johnson@example.test',
    phone: '555-0101',
  },
  {
    id: 2,
    firstName: 'Morgan',
    lastName: 'Lee',
    name: 'Morgan Lee',
    email: 'morgan.lee@example.test',
    phone: '555-0102',
  },
  {
    id: 3,
    firstName: 'Jordan',
    lastName: 'Davis',
    name: 'Jordan Davis',
    email: 'jordan.davis@example.test',
    phone: '555-0103',
  },
  {
    id: 4,
    firstName: 'Riley',
    lastName: 'Patel',
    name: 'Riley Patel',
    email: 'riley.patel@example.test',
    phone: '555-0104',
  },
  {
    id: 5,
    firstName: 'Casey',
    lastName: 'Nguyen',
    name: 'Casey Nguyen',
    email: 'casey.nguyen@example.test',
    phone: '555-0105',
  },
];

export async function GET(request: Request) {
  await new Promise((resolve) => setTimeout(resolve, 250));

  const search = new URL(request.url).searchParams.get('search')?.trim().toLowerCase() ?? '';
  const matchingUsers = search
    ? users.filter((user) =>
      `${user.name} ${user.email}`.toLowerCase().includes(search)
    )
    : users;

  return NextResponse.json({ users: matchingUsers });
}
