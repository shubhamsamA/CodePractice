import type { Question } from '@/lib/types';

interface ReactInterviewQuestion {
  id: string;
  title: string;
  description: string;
  difficulty: Question['difficulty'];
  tags: string[];
  starterCode: string;
  solution: string;
  hints: string[];
  apiResponses?: Question['apiResponses'];
  checks: Array<{
    input: string;
    expectedOutput: string;
    description: string;
  }>;
}

function createQuestion(question: ReactInterviewQuestion): Question {
  return {
    id: question.id,
    title: question.title,
    description: question.description,
    difficulty: question.difficulty,
    category: 'React',
    tags: question.tags,
    starterCode: { react: question.starterCode },
    solution: { react: question.solution },
    testCases: question.checks.map((check, index) => ({
      id: String(index + 1),
      ...check,
    })),
    hints: question.hints,
    apiResponses: question.apiResponses,
    createdAt: '2026-12-20T00:00:00Z',
    updatedAt: '2026-12-20T00:00:00Z',
  };
}

export const reactInterviewQuestions: Question[] = [
  createQuestion({
    id: 'react-7',
    title: 'Pagination',
    description: 'Render a long list of records in pages. Add Previous and Next controls, show the current page and page count, and disable navigation at either end. Keep the visible slice derived from the source array.',
    difficulty: 'easy',
    tags: ['state', 'array-slice', 'pagination'],
    starterCode: `import { useState } from 'react';

const records = Array.from({ length: 23 }, (_, index) => ({
  id: index + 1,
  name: 'Record ' + (index + 1),
}));

function Pagination() {
  const [page, setPage] = useState(1);
  const pageSize = 5;

  // Calculate pageCount and the visible records.

  return (
    <section>
      <h1>Records</h1>
      <ul>{/* Render the current page */}</ul>
      <button type="button" disabled={page === 1}>Previous</button>
      <span>Page {page} of {/* pageCount */}</span>
      <button type="button">Next</button>
    </section>
  );
}

export default Pagination;`,
    solution: `import { useState } from 'react';

const records = Array.from({ length: 23 }, (_, index) => ({
  id: index + 1,
  name: 'Record ' + (index + 1),
}));

function Pagination() {
  const [page, setPage] = useState(1);
  const pageSize = 5;
  const pageCount = Math.ceil(records.length / pageSize);
  const visibleRecords = records.slice((page - 1) * pageSize, page * pageSize);

  return (
    <section>
      <h1>Records</h1>
      <ul>
        {visibleRecords.map((record) => <li key={record.id}>{record.name}</li>)}
      </ul>
      <button type="button" disabled={page === 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>
        Previous
      </button>
      <span aria-live="polite"> Page {page} of {pageCount} </span>
      <button type="button" disabled={page === pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))}>
        Next
      </button>
    </section>
  );
}

export default Pagination;`,
    hints: [
      'Compute the page count with Math.ceil(total / pageSize).',
      'Use slice((page - 1) * pageSize, page * pageSize) for the visible rows.',
      'Guard Previous and Next so the page stays between 1 and pageCount.',
    ],
    checks: [
      { input: 'Open page 1', expectedOutput: 'Records 1-5 are shown and Previous is disabled', description: 'First page boundary' },
      { input: 'Move to the last page', expectedOutput: 'Records 21-23 are shown and Next is disabled', description: 'Last page boundary' },
    ],
  }),
  createQuestion({
    id: 'react-8',
    title: 'Stopwatch',
    description: 'Build a stopwatch with Start, Stop, and Reset controls. Use a ref to store the interval handle so repeated clicks do not create multiple timers, and clean up the interval when the component unmounts.',
    difficulty: 'medium',
    tags: ['useRef', 'useEffect', 'intervals', 'cleanup'],
    starterCode: `import { useEffect, useRef, useState } from 'react';

function Stopwatch() {
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef(null);

  // Implement start, stop, reset, and unmount cleanup.

  return (
    <section>
      <h1>Stopwatch</h1>
      <output>{(elapsed / 1000).toFixed(1)} s</output>
      <button type="button">Start</button>
      <button type="button">Stop</button>
      <button type="button">Reset</button>
    </section>
  );
}

export default Stopwatch;`,
    solution: `import { useEffect, useRef, useState } from 'react';

function Stopwatch() {
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef(null);

  const start = () => {
    if (intervalRef.current !== null) return;
    intervalRef.current = setInterval(() => {
      setElapsed((current) => current + 100);
    }, 100);
  };

  const stop = () => {
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  };

  const reset = () => {
    stop();
    setElapsed(0);
  };

  useEffect(() => () => clearInterval(intervalRef.current), []);

  return (
    <section>
      <h1>Stopwatch</h1>
      <output aria-live="polite">{(elapsed / 1000).toFixed(1)} s</output>
      <div>
        <button type="button" onClick={start}>Start</button>
        <button type="button" onClick={stop}>Stop</button>
        <button type="button" onClick={reset}>Reset</button>
      </div>
    </section>
  );
}

export default Stopwatch;`,
    hints: [
      'A ref persists the interval handle without causing a render.',
      'Check the ref before starting so only one interval can run.',
      'Clear the interval both when stopping and in the effect cleanup.',
      'Use a functional state update inside the timer callback.',
    ],
    checks: [
      { input: 'Start, wait, then stop', expectedOutput: 'Elapsed time increases and then stays still', description: 'Start and stop the timer' },
      { input: 'Click Start twice', expectedOutput: 'Only one timer advances the display', description: 'Avoid duplicate intervals' },
      { input: 'Click Reset', expectedOutput: 'Timer stops and display returns to zero', description: 'Reset clears timer and state' },
    ],
  }),
  createQuestion({
    id: 'react-9',
    title: 'Autocomplete',
    description: 'Create a user autocomplete field backed by GET /api/practice/users?search=<query>. Debounce requests, show loading and error states, cancel outdated requests, and display selectable suggestions. Formatted and raw response examples are shown below.',
    difficulty: 'hard',
    tags: ['api', 'debouncing', 'race-conditions', 'AbortController'],
    apiResponses: [
      {
        label: 'Matching users',
        endpoint: 'GET /api/practice/users?search=avery',
        status: 200,
        body: {
          users: [{
            id: 1,
            firstName: 'Avery',
            lastName: 'Johnson',
            name: 'Avery Johnson',
            email: 'avery.johnson@example.test',
            phone: '555-0101',
          }],
        },
      },
      {
        label: 'No matches',
        endpoint: 'GET /api/practice/users?search=unknown',
        status: 200,
        body: { users: [] },
      },
    ],
    starterCode: `import { useEffect, useState } from 'react';

function Autocomplete() {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Debounce the request and cancel it when the query changes.
    // GET /api/practice/users?search=avery returns:
    // { "users": [{ "id": 1, "firstName": "Avery", "lastName": "Johnson", "name": "Avery Johnson", "email": "avery.johnson@example.test", "phone": "555-0101" }] }
  }, [query]);

  return (
    <section>
      <label>
        Search users
        <input value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      {loading && <p>Loading...</p>}
      {error && <p role="alert">{error}</p>}
      <ul>{/* Render selectable suggestions */}</ul>
    </section>
  );
}

export default Autocomplete;`,
    solution: `import { useEffect, useState } from 'react';

function Autocomplete() {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const search = query.trim();
    if (!search) {
      setUsers([]);
      setLoading(false);
      setError('');
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(
          '/api/practice/users?search=' + encodeURIComponent(search),
          { signal: controller.signal }
        );
        if (!response.ok) throw new Error('Could not load suggestions');
        const result = await response.json();
        setUsers(result.users || []);
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'Search failed');
          setUsers([]);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query]);

  return (
    <section>
      <label>
        Search users
        <input
          value={query}
          onChange={(event) => { setQuery(event.target.value); setSelected(''); }}
          aria-autocomplete="list"
          aria-controls="user-suggestions"
        />
      </label>
      {loading && <p role="status">Loading...</p>}
      {error && <p role="alert">{error}</p>}
      <ul id="user-suggestions">
        {users.map((user) => (
          <li key={user.id}>
            <button type="button" onClick={() => { setSelected(user.firstName + ' ' + user.lastName); setQuery(user.firstName + ' ' + user.lastName); setUsers([]); }}>
              {user.firstName} {user.lastName}
            </button>
          </li>
        ))}
      </ul>
      {selected && <p aria-live="polite">Selected: {selected}</p>}
    </section>
  );
}

export default Autocomplete;`,
    hints: [
      'Wait until the user pauses typing before starting a request.',
      'Abort the previous request in the effect cleanup so stale responses cannot win.',
      'Check response.ok and keep loading, error, and results as separate state.',
      'Encode the query before adding it to the request URL.',
    ],
    checks: [
      { input: 'Type a user name, then quickly replace it', expectedOutput: 'Only suggestions for the latest query remain', description: 'Out-of-order requests are ignored' },
      { input: 'Clear the input', expectedOutput: 'Suggestions clear and no request remains active', description: 'Empty query cleanup' },
      { input: 'Choose a suggestion', expectedOutput: 'The selected user is shown in the input', description: 'Select a suggestion' },
    ],
  }),
  createQuestion({
    id: 'react-10',
    title: 'OTP Input',
    description: 'Build a six-digit one-time-password input. Support digit-only entry, automatic focus movement, backspace and arrow navigation, and pasting a complete code.',
    difficulty: 'medium',
    tags: ['useRef', 'keyboard-events', 'focus-management', 'forms'],
    starterCode: `import { useRef, useState } from 'react';

function OtpInput() {
  const [digits, setDigits] = useState(Array(6).fill(''));
  const inputRefs = useRef([]);

  // Handle a digit, navigation keys, and pasting a full code.

  return (
    <section>
      <h1>Enter verification code</h1>
      <div>
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(element) => { inputRefs.current[index] = element; }}
            value={digit}
            onChange={(event) => {/* Update this digit */}}
            onKeyDown={(event) => {/* Move focus */}}
            inputMode="numeric"
            maxLength={1}
            aria-label={'Digit ' + (index + 1)}
          />
        ))}
      </div>
    </section>
  );
}

export default OtpInput;`,
    solution: `import { useRef, useState } from 'react';

function OtpInput() {
  const [digits, setDigits] = useState(Array(6).fill(''));
  const inputRefs = useRef([]);

  const updateDigit = (index, rawValue) => {
    const digit = rawValue.replace(/\\D/g, '').slice(-1);
    setDigits((current) => current.map((value, position) => position === index ? digit : value));
    if (digit && index < digits.length - 1) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (event, index) => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) inputRefs.current[index - 1]?.focus();
    if (event.key === 'ArrowLeft' && index > 0) inputRefs.current[index - 1]?.focus();
    if (event.key === 'ArrowRight' && index < digits.length - 1) inputRefs.current[index + 1]?.focus();
  };

  const handlePaste = (event) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData('text').replace(/\\D/g, '').slice(0, digits.length);
    const nextDigits = Array(digits.length).fill('');
    for (let index = 0; index < pasted.length; index++) nextDigits[index] = pasted[index];
    setDigits(nextDigits);
    inputRefs.current[Math.min(pasted.length, digits.length - 1)]?.focus();
  };

  return (
    <section>
      <h1>Enter verification code</h1>
      <div style={{ display: 'flex', gap: 8 }}>
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(element) => { inputRefs.current[index] = element; }}
            value={digit}
            onChange={(event) => updateDigit(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            onPaste={index === 0 ? handlePaste : undefined}
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={1}
            aria-label={'Digit ' + (index + 1)}
            style={{ width: 44, height: 48, textAlign: 'center', fontSize: 20 }}
          />
        ))}
      </div>
      <p aria-live="polite">{digits.join('').length === digits.length ? 'Code ready to submit' : 'Enter all six digits'}</p>
    </section>
  );
}

export default OtpInput;`,
    hints: [
      'Keep the digits in an array and store input elements in a ref array.',
      'Strip non-digits before updating state.',
      'Move focus only when appropriate; support both arrow keys and Backspace.',
      'Handle paste at the first input and distribute the pasted digits.',
    ],
    checks: [
      { input: 'Type a digit in the first box', expectedOutput: 'The next input receives focus', description: 'Automatic focus advance' },
      { input: 'Paste 123456 into the first box', expectedOutput: 'All six boxes contain the pasted digits', description: 'Paste full OTP' },
      { input: 'Press Backspace in an empty box', expectedOutput: 'Focus moves to the previous box', description: 'Backspace navigation' },
    ],
  }),
  createQuestion({
    id: 'react-11',
    title: 'Star Rating',
    description: 'Create an accessible five-star rating control. Show a temporary hover rating, commit a rating on click, and let keyboard users select a value.',
    difficulty: 'easy',
    tags: ['events', 'state', 'accessibility', 'radio-buttons'],
    starterCode: `import { useState } from 'react';

function StarRating() {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  return (
    <section>
      <h1>Rate this experience</h1>
      <div role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((value) => (
          <button key={value} type="button" role="radio">
            {/* Render filled or empty star and update the rating */}
          </button>
        ))}
      </div>
      <p>{rating ? 'Your rating: ' + rating : 'No rating selected'}</p>
    </section>
  );
}

export default StarRating;`,
    solution: `import { useState } from 'react';

function StarRating() {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const shownRating = hoverRating || rating;

  return (
    <section>
      <h1>Rate this experience</h1>
      <div role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={rating === value}
            aria-label={value + ' out of 5 stars'}
            onMouseEnter={() => setHoverRating(value)}
            onMouseLeave={() => setHoverRating(0)}
            onFocus={() => setHoverRating(value)}
            onBlur={() => setHoverRating(0)}
            onClick={() => setRating(value)}
            style={{ fontSize: 32, color: value <= shownRating ? '#e5a100' : '#9ca3af', background: 'none', border: 0, cursor: 'pointer' }}
          >
            {value <= shownRating ? '★' : '☆'}
          </button>
        ))}
      </div>
      <p aria-live="polite">{rating ? 'Your rating: ' + rating + ' out of 5' : 'No rating selected'}</p>
    </section>
  );
}

export default StarRating;`,
    hints: [
      'Keep the committed rating separate from the temporary hover value.',
      'Use the hover value for display and the committed value for aria-checked.',
      'Give each rating control an accessible name and radio semantics.',
    ],
    checks: [
      { input: 'Hover over the fourth star', expectedOutput: 'Four stars highlight without saving a rating', description: 'Preview hover state' },
      { input: 'Select the third star', expectedOutput: 'Three stars remain selected after pointer leaves', description: 'Commit selected rating' },
    ],
  }),
  createQuestion({
    id: 'react-12',
    title: 'Shopping Cart',
    description: 'Build a small product catalog and cart using useReducer and Context. Support adding products, changing quantities, removing items, and calculating the total.',
    difficulty: 'hard',
    tags: ['useReducer', 'Context API', 'state-management', 'immutable-state'],
    starterCode: `import { useReducer } from 'react';

const products = [
  { id: 1, name: 'Notebook', price: 4.5 },
  { id: 2, name: 'Desk lamp', price: 24 },
  { id: 3, name: 'Pen set', price: 8 },
];

function cartReducer(state, action) {
  // Handle add, decrement, and remove actions immutably.
  return state;
}

function ShoppingCart() {
  // Create a context provider and render products and cart items.
  return <main><h1>Store</h1></main>;
}

export default ShoppingCart;`,
    solution: `import { useReducer } from 'react';

const products = [
  { id: 1, name: 'Notebook', price: 4.5 },
  { id: 2, name: 'Desk lamp', price: 24 },
  { id: 3, name: 'Pen set', price: 8 },
];

const CartContext = React.createContext(null);

function cartReducer(state, action) {
  if (action.type === 'add') {
    const existing = state.items.find((item) => item.id === action.product.id);
    const items = existing
      ? state.items.map((item) => item.id === action.product.id ? { ...item, quantity: item.quantity + 1 } : item)
      : [...state.items, { ...action.product, quantity: 1 }];
    return { items };
  }
  if (action.type === 'decrement') {
    return { items: state.items.map((item) => item.id === action.id ? { ...item, quantity: item.quantity - 1 } : item).filter((item) => item.quantity > 0) };
  }
  if (action.type === 'remove') {
    return { items: state.items.filter((item) => item.id !== action.id) };
  }
  return state;
}

function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });
  return <CartContext.Provider value={{ state, dispatch }}>{children}</CartContext.Provider>;
}

function Storefront() {
  const { state, dispatch } = React.useContext(CartContext);
  const total = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <main>
      <h1>Store</h1>
      <section>
        <h2>Products</h2>
        {products.map((product) => (
          <p key={product.id}>
            {product.name} — \${product.price.toFixed(2)}
            <button type="button" onClick={() => dispatch({ type: 'add', product })}>Add</button>
          </p>
        ))}
      </section>
      <section>
        <h2>Cart ({state.items.reduce((sum, item) => sum + item.quantity, 0)})</h2>
        {state.items.map((item) => (
          <p key={item.id}>
            {item.name} × {item.quantity}
            <button type="button" onClick={() => dispatch({ type: 'decrement', id: item.id })}>−</button>
            <button type="button" onClick={() => dispatch({ type: 'remove', id: item.id })}>Remove</button>
          </p>
        ))}
        <strong>Total: \${total.toFixed(2)}</strong>
      </section>
    </main>
  );
}

function ShoppingCart() {
  return <CartProvider><Storefront /></CartProvider>;
}

export default ShoppingCart;`,
    hints: [
      'Keep cart data in a reducer and return new state objects for every action.',
      'Use Context to expose the reducer state and dispatch to the catalog and cart.',
      'Calculate the total from current item prices and quantities.',
      'When decrementing a quantity to zero, remove that item.',
    ],
    checks: [
      { input: 'Add a notebook twice', expectedOutput: 'Notebook quantity is 2 and total is $9.00', description: 'Adding increments quantity' },
      { input: 'Decrement the last unit', expectedOutput: 'The item is removed from the cart', description: 'Zero quantity cleanup' },
      { input: 'Remove an item', expectedOutput: 'Cart count and total update', description: 'Remove item from cart' },
    ],
  }),
  createQuestion({
    id: 'react-13',
    title: 'Infinite Scrolling',
    description: 'Render a feed in small batches and load the next batch when a sentinel enters the viewport. Use IntersectionObserver, keep the observer connected to the sentinel, and disconnect it during cleanup.',
    difficulty: 'hard',
    tags: ['IntersectionObserver', 'useEffect', 'useRef', 'cleanup'],
    starterCode: `import { useEffect, useRef, useState } from 'react';

const posts = Array.from({ length: 30 }, (_, index) => ({
  id: index + 1,
  title: 'Post ' + (index + 1),
}));

function InfiniteScrolling() {
  const [visibleCount, setVisibleCount] = useState(6);
  const sentinelRef = useRef(null);

  useEffect(() => {
    // Observe the sentinel and disconnect during cleanup.
  }, []);

  return (
    <section>
      <h1>Latest posts</h1>
      {posts.slice(0, visibleCount).map((post) => <article key={post.id}>{post.title}</article>)}
      <div ref={sentinelRef}>Loading more posts...</div>
    </section>
  );
}

export default InfiniteScrolling;`,
    solution: `import { useEffect, useRef, useState } from 'react';

const posts = Array.from({ length: 30 }, (_, index) => ({
  id: index + 1,
  title: 'Post ' + (index + 1),
}));

function InfiniteScrolling() {
  const [visibleCount, setVisibleCount] = useState(6);
  const sentinelRef = useRef(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setVisibleCount((current) => Math.min(posts.length, current + 6));
      }
    }, { rootMargin: '100px' });

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  const visiblePosts = posts.slice(0, visibleCount);
  const hasMore = visibleCount < posts.length;

  return (
    <section>
      <h1>Latest posts</h1>
      {visiblePosts.map((post) => <article key={post.id}>{post.title}</article>)}
      {hasMore ? (
        <div ref={sentinelRef} role="status">Scroll to load more posts...</div>
      ) : (
        <p>You have reached the end.</p>
      )}
    </section>
  );
}

export default InfiniteScrolling;`,
    hints: [
      'Attach the observer to a real sentinel element using a ref.',
      'Update the visible count with a functional state setter.',
      'Use disconnect in the effect cleanup to avoid a dangling observer.',
      'Stop observing once all records are visible.',
    ],
    checks: [
      { input: 'Load the feed and scroll to the sentinel', expectedOutput: 'The next batch of posts appears', description: 'Intersection triggers next batch' },
      { input: 'Scroll until all posts are shown', expectedOutput: 'No more items are added and an end message appears', description: 'Feed ends at the record count' },
    ],
  }),
  createQuestion({
    id: 'react-14',
    title: 'Custom useFetch',
    description: 'Extract API lifecycle behavior into a reusable useFetch(url) hook. Return data, loading, error, and refetch values, and cancel an in-flight request when the URL changes or the component unmounts. Formatted and raw success and error responses are shown below.',
    difficulty: 'hard',
    tags: ['custom-hooks', 'useEffect', 'async-await', 'AbortController'],
    apiResponses: [
      {
        label: 'Successful post',
        endpoint: 'GET /api/practice/posts/1',
        status: 200,
        body: {
          id: 1,
          title: 'Build reliable interfaces',
          body: 'Small components and clear loading states make applications easier to use.',
        },
      },
      {
        label: 'Unknown post',
        endpoint: 'GET /api/practice/posts/99',
        status: 404,
        body: { message: 'Post not found' },
      },
    ],
    starterCode: `import { useEffect, useState } from 'react';

function useFetch(url) {
  // TODO: implement the request lifecycle.
  return { data: null, loading: false, error: '', refetch: () => {} };
}

function FetchExample() {
  const { data, loading, error, refetch } = useFetch('/api/practice/posts/1');
  // A successful response is { id, title, body }.

  return (
    <section>
      <h1>Post</h1>
      {loading && <p>Loading...</p>}
      {error && <p role="alert">{error}</p>}
      {data && <h2>{data.title}</h2>}
      <button type="button" onClick={refetch}>Refresh</button>
    </section>
  );
}

export default FetchExample;`,
    solution: `import { useEffect, useState } from 'react';

function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(url));
  const [error, setError] = useState('');
  const [requestNumber, setRequestNumber] = useState(0);

  useEffect(() => {
    if (!url) {
      setData(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError('');

    const load = async () => {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error('Request failed with status ' + response.status);
        const result = await response.json();
        setData(result);
      } catch (requestError) {
        if (requestError.name !== 'AbortError') setError(requestError.message || 'Request failed');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    load();
    return () => controller.abort();
  }, [url, requestNumber]);

  return { data, loading, error, refetch: () => setRequestNumber((current) => current + 1) };
}

function FetchExample() {
  const { data, loading, error, refetch } = useFetch('/api/practice/posts/1');

  return (
    <section>
      <h1>Post</h1>
      {loading && <p role="status">Loading...</p>}
      {error && <p role="alert">{error}</p>}
      {data && <article><h2>{data.title}</h2><p>{data.body}</p></article>}
      <button type="button" onClick={refetch}>Refresh</button>
    </section>
  );
}

export default FetchExample;`,
    hints: [
      'A custom hook is a function that calls other hooks and starts with use.',
      'Create and abort an AbortController for each URL/request lifecycle.',
      'Check response.ok before parsing JSON and expose errors to the caller.',
      'Use a request counter or reducer to let refetch trigger the effect again.',
    ],
    checks: [
      { input: 'Render with a valid URL', expectedOutput: 'Loading changes to the fetched post', description: 'Successful request lifecycle' },
      { input: 'Click Refresh', expectedOutput: 'A new request starts and loading is shown', description: 'Refetch starts a new request' },
      { input: 'Unmount or change the URL while loading', expectedOutput: 'The old request is aborted', description: 'Request cleanup' },
    ],
  }),
  createQuestion({
    id: 'react-15',
    title: 'Nested Comments',
    description: 'Render a threaded comment discussion recursively. Allow users to reply to any comment and update the nested tree immutably without changing unrelated branches.',
    difficulty: 'hard',
    tags: ['recursion', 'nested-state', 'immutable-updates', 'components'],
    starterCode: `import { useState } from 'react';

const initialComments = [
  { id: 1, text: 'What is your favorite React feature?', replies: [
    { id: 2, text: 'Composable components.', replies: [] },
  ] },
];

function CommentItem({ comment, onReply }) {
  // Render this comment, a reply form, and child CommentItem components.
  return <article>{comment.text}</article>;
}

function addReply(comments, targetId, reply) {
  // Recursively return a new comment tree with the reply attached.
  return comments;
}

function NestedComments() {
  const [comments, setComments] = useState(initialComments);
  return <section>{/* Render the comment tree */}</section>;
}

export default NestedComments;`,
    solution: `import { useState } from 'react';

const initialComments = [
  { id: 1, text: 'What is your favorite React feature?', replies: [
    { id: 2, text: 'Composable components.', replies: [] },
  ] },
];

function addReply(comments, targetId, reply) {
  return comments.map((comment) => {
    if (comment.id === targetId) {
      return { ...comment, replies: [...comment.replies, reply] };
    }
    return { ...comment, replies: addReply(comment.replies, targetId, reply) };
  });
}

function CommentItem({ comment, onReply }) {
  const [draft, setDraft] = useState('');

  const submitReply = (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onReply(comment.id, { id: Date.now(), text, replies: [] });
    setDraft('');
  };

  return (
    <article style={{ margin: '12px 0 12px 18px', paddingLeft: 12, borderLeft: '2px solid #d1d5db' }}>
      <p>{comment.text}</p>
      <form onSubmit={submitReply}>
        <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Write a reply" />
        <button type="submit">Reply</button>
      </form>
      {comment.replies.map((reply) => (
        <CommentItem key={reply.id} comment={reply} onReply={onReply} />
      ))}
    </article>
  );
}

function NestedComments() {
  const [comments, setComments] = useState(initialComments);
  const replyTo = (targetId, reply) => {
    setComments((current) => addReply(current, targetId, reply));
  };

  return (
    <section>
      <h1>Discussion</h1>
      {comments.map((comment) => <CommentItem key={comment.id} comment={comment} onReply={replyTo} />)}
    </section>
  );
}

export default NestedComments;`,
    hints: [
      'Create a recursive component that renders the comment and then its replies.',
      'In the tree update function, map over the current level and copy each changed ancestor.',
      'Never mutate replies with push; create a new array instead.',
      'Use functional setState so a reply is based on the latest tree.',
    ],
    checks: [
      { input: 'Reply to a top-level comment', expectedOutput: 'The new reply appears nested under that comment', description: 'Add a first-level reply' },
      { input: 'Reply to a nested comment', expectedOutput: 'The new reply appears at the correct depth', description: 'Add a recursive reply' },
    ],
  }),
  createQuestion({
    id: 'react-16',
    title: 'File Explorer',
    description: 'Build a nested file explorer from tree-shaped data. Render folders and files recursively, let folders expand and collapse, and preserve the correct indentation at each depth.',
    difficulty: 'medium',
    tags: ['tree-traversal', 'recursion', 'conditional-rendering', 'useState'],
    starterCode: `import { useState } from 'react';

const fileTree = [
  { id: 'src', name: 'src', children: [
    { id: 'app', name: 'app', children: [
      { id: 'page', name: 'page.tsx' },
    ] },
    { id: 'components', name: 'components', children: [
      { id: 'button', name: 'Button.tsx' },
    ] },
  ] },
  { id: 'readme', name: 'README.md' },
];

function FileNode({ node, depth }) {
  // Toggle folders and recursively render children.
  return <div>{node.name}</div>;
}

function FileExplorer() {
  return <section><h1>Files</h1>{/* Render the root nodes */}</section>;
}

export default FileExplorer;`,
    solution: `import { useState } from 'react';

const fileTree = [
  { id: 'src', name: 'src', children: [
    { id: 'app', name: 'app', children: [
      { id: 'page', name: 'page.tsx' },
    ] },
    { id: 'components', name: 'components', children: [
      { id: 'button', name: 'Button.tsx' },
    ] },
  ] },
  { id: 'readme', name: 'README.md' },
];

function FileNode({ node, depth }) {
  const [expanded, setExpanded] = useState(depth === 0);
  const isFolder = Array.isArray(node.children);

  return (
    <div>
      <button
        type="button"
        onClick={() => isFolder && setExpanded((current) => !current)}
        aria-expanded={isFolder ? expanded : undefined}
        style={{ display: 'block', marginLeft: depth * 18, border: 0, background: 'transparent', padding: 5, cursor: isFolder ? 'pointer' : 'default' }}
      >
        {isFolder ? (expanded ? '▾ ' : '▸ ') : '· '}{node.name}
      </button>
      {isFolder && expanded && node.children.map((child) => (
        <FileNode key={child.id} node={child} depth={depth + 1} />
      ))}
    </div>
  );
}

function FileExplorer() {
  return (
    <section>
      <h1>Files</h1>
      {fileTree.map((node) => <FileNode key={node.id} node={node} depth={0} />)}
    </section>
  );
}

export default FileExplorer;`,
    hints: [
      'Represent folders with children and files without children.',
      'Use one recursive component for both the current node and its descendants.',
      'Keep each folder’s expanded state local to its FileNode instance.',
      'Pass depth to descendants to calculate indentation.',
    ],
    checks: [
      { input: 'Expand src, then components', expectedOutput: 'Nested folders and their files appear at increasing indentation', description: 'Recursive folder expansion' },
      { input: 'Collapse src', expectedOutput: 'All descendants of src are hidden', description: 'Collapse a parent folder' },
    ],
  }),
  createQuestion({
    id: 'react-17',
    title: 'Performance Optimization',
    description: 'Optimize a searchable product catalog. Use memo to prevent unchanged rows from rerendering, useMemo for derived filtered data, and useCallback for stable event handlers.',
    difficulty: 'hard',
    tags: ['memo', 'useMemo', 'useCallback', 'render-performance'],
    starterCode: `import { useCallback, useMemo, useState } from 'react';

const products = [
  { id: 1, name: 'Notebook', category: 'Stationery' },
  { id: 2, name: 'Desk lamp', category: 'Home' },
  { id: 3, name: 'Pen set', category: 'Stationery' },
  { id: 4, name: 'Water bottle', category: 'Outdoors' },
];

function ProductRow({ product, onAdd }) {
  return <li>{product.name} <button onClick={() => onAdd(product.id)}>Add</button></li>;
}

function ProductCatalog() {
  const [query, setQuery] = useState('');
  const [cartCount, setCartCount] = useState(0);
  // Memoize the filtered list and stable callback.
  return <section><h1>Products</h1>{/* Render optimized rows */}</section>;
}

export default ProductCatalog;`,
    solution: `import { useCallback, useMemo, useState } from 'react';

const products = [
  { id: 1, name: 'Notebook', category: 'Stationery' },
  { id: 2, name: 'Desk lamp', category: 'Home' },
  { id: 3, name: 'Pen set', category: 'Stationery' },
  { id: 4, name: 'Water bottle', category: 'Outdoors' },
];

const ProductRow = React.memo(function ProductRow({ product, onAdd }) {
  return (
    <li>
      {product.name} <span>{product.category}</span>
      <button type="button" onClick={() => onAdd(product.id)}>Add</button>
    </li>
  );
});

function ProductCatalog() {
  const [query, setQuery] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const normalizedQuery = query.trim().toLowerCase();
  const visibleProducts = useMemo(() => products.filter((product) =>
    (product.name + ' ' + product.category).toLowerCase().includes(normalizedQuery)
  ), [normalizedQuery]);
  const addToCart = useCallback(() => {
    setCartCount((count) => count + 1);
  }, []);

  return (
    <section>
      <h1>Products</h1>
      <label>
        Search
        <input value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <p aria-live="polite">Items in cart: {cartCount}</p>
      <ul>
        {visibleProducts.map((product) => (
          <ProductRow key={product.id} product={product} onAdd={addToCart} />
        ))}
      </ul>
    </section>
  );
}

export default ProductCatalog;`,
    hints: [
      'Wrap the row component with React.memo so unchanged props can skip a render.',
      'Compute filteredProducts with useMemo and depend on the normalized query.',
      'Wrap the callback passed to rows in useCallback so its identity remains stable.',
      'Memoization helps only when dependencies and props are stable.',
    ],
    checks: [
      { input: 'Change the cart count', expectedOutput: 'Rows with unchanged props can skip rerendering', description: 'Stable memoized row props' },
      { input: 'Change the search query', expectedOutput: 'Filtered results update to match the query', description: 'Memoized derived list updates' },
    ],
  }),
];
