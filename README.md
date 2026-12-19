This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Clerk authentication and Neon storage

1. Copy `.env.example` to `.env.local` when you are ready to configure cloud accounts. The included blank `.env` keeps guest mode enabled by default.
2. Add the publishable and secret keys from your Clerk application.
3. Add the pooled Neon connection string as `DATABASE_URL` and its direct connection string as `DATABASE_URL_UNPOOLED`.
4. Run `npm run db:migrate:dev` to create the account-data table in your Neon database.
5. Run `npm run dev`.

The app uses Clerk for sign-in and stores each signed-in user's custom questions and practice progress in Neon through Prisma. Unclaimed guest browser data can be merged into the signed-in account, while data already associated with another Clerk account is kept separate. Database migrations use the direct connection; runtime queries use the pooled connection. Without Clerk keys, the app remains available in guest mode and shows that authentication needs configuration.

## Low-Level Design questions

The question library includes 17 LLD exercises adapted from [abhaypaswan/lld-python](https://github.com/abhaypaswan/lld-python). Each exercise provides a full problem statement, design requirements, assumptions, multiple scenario cases, a review checklist, interview follow-ups, and a multi-file starter project. Files are saved per question and language. Scenario tests call `solution(input)` from `src/index`; the runner bundles all files into one scope, so use globally available declarations rather than `import`/`export`. See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) for attribution and the MIT license.

The browser runner checks the visible scenario contract; it does not prove a full architecture is correct. JavaScript, TypeScript, Python, and C++ scenarios run in browser workers; Java, Go, and Rust have editor support only. Human review packets and optional AI reviews include every project file. You can also create your own question with the LLD category.

AI review is optional. Add a Google Gemini API key to `GEMINI_API_KEY` in `.env.local` (copied from `.env.example`) to enable it. Keep this value server-side; do not use a `NEXT_PUBLIC_` variable. When requested, the app sends the current code, question context, and available visible test results to Google Gemini. AI feedback is advisory and does not execute or prove the code correct. Check Google's current data-handling terms and pricing before enabling the feature. Without the key, human review remains available.

## React interview questions

The React question library includes exercises for todo CRUD, debounced search, API fetching, pagination, stopwatch cleanup, autocomplete, OTP inputs, accordions, star ratings, shopping carts, infinite scrolling, custom fetch hooks, nested comments, file explorers, and performance optimization. React UI exercises are intended to be implemented and checked in the live preview.

API exercises use local mock endpoints and do not require credentials or an external service. The question details show each endpoint's pretty-printed JSON and compact raw response body.

- `GET /api/practice/users` returns `{ "users": [...] }` with five user records. `GET /api/practice/users?search=<query>` returns the same shape filtered by name or email.
- `GET /api/practice/posts/:id` returns a post with `id`, `title`, and `body`; an unknown ID returns status `404` and `{ "message": "Post not found" }`.

Example for `GET /api/practice/users?search=avery`:

```json
{
  "users": [
    {
      "id": 1,
      "firstName": "Avery",
      "lastName": "Johnson",
      "name": "Avery Johnson",
      "email": "avery.johnson@example.test",
      "phone": "555-0101"
    }
  ]
}
```

Raw body: `{"users":[{"id":1,"firstName":"Avery","lastName":"Johnson","name":"Avery Johnson","email":"avery.johnson@example.test","phone":"555-0101"}]}`

Example for `GET /api/practice/posts/1`:

```json
{
  "id": 1,
  "title": "Build reliable interfaces",
  "body": "Small components and clear loading states make applications easier to use."
}
```

Raw body: `{"id":1,"title":"Build reliable interfaces","body":"Small components and clear loading states make applications easier to use."}`

## Random Practice

Open `/random-practice` to get React or HTML, CSS, and JavaScript challenges, or choose **Start from blank** to write code from scratch. Both workspaces include a live preview, and drafts remain available while switching modes or challenges during the current page session.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
