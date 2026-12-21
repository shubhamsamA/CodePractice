import type { Question } from '@/lib/types';
import { javascriptUtilityQuestions } from './javascriptUtilityQuestions';
import { lldQuestions } from './lldQuestions';
import { reactInterviewQuestions } from './reactInterviewQuestions';

export const sampleQuestions: Question[] = [
  {
    id: 'js-1',
    title: 'Reverse a String',
    description: 'Write a function that takes a string and returns it reversed.',
    difficulty: 'easy',
    category: 'JavaScript',
    tags: ['strings', 'functions', 'basics'],
    starterCode: {
      javascript: `function reverseString(str) {
  // Your code here
}

// Test cases
console.log(reverseString("hello")); // "olleh"
console.log(reverseString("world")); // "dlrow"
console.log(reverseString("")); // ""

function solution(input) {
  return reverseString(input);
}`,
    },
    solution: {
      javascript: `function reverseString(str) {
  return str.split('').reverse().join('');
}

// Alternative using reduce
function reverseString(str) {
  return str.split('').reduce((rev, char) => char + rev, '');
}

function solution(input) {
  return reverseString(input);
}`,
    },
    testCases: [
      { id: '1', input: '"hello"', expectedOutput: 'olleh', description: 'Basic string reversal' },
      { id: '2', input: '"world"', expectedOutput: 'dlrow', description: 'Another basic case' },
      { id: '3', input: '""', expectedOutput: '', description: 'Empty string' },
      { id: '4', input: '"a"', expectedOutput: 'a', description: 'Single character' },
      { id: '5', input: '"racecar"', expectedOutput: 'racecar', description: 'Palindrome' },
    ],
    hints: [
      'Strings can be converted to arrays using split("")',
      'Arrays have a reverse() method',
      'Arrays can be joined back into strings using join("")',
    ],
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'js-2',
    title: 'Find the Maximum Number',
    description: 'Write a function that takes an array of numbers and returns the largest number.',
    difficulty: 'easy',
    category: 'JavaScript',
    tags: ['arrays', 'math', 'basics'],
    starterCode: {
      javascript: `function findMax(arr) {
  // Your code here
}

// Test cases
console.log(findMax([1, 5, 3, 9, 2])); // 9
console.log(findMax([-5, -2, -10])); // -2
console.log(findMax([42])); // 42

function solution(input) {
  return findMax(input);
}`,
    },
    solution: {
      javascript: `function findMax(arr) {
  if (arr.length === 0) return undefined;
  return Math.max(...arr);
}

// Alternative with reduce
function findMax(arr) {
  if (arr.length === 0) return undefined;
  return arr.reduce((max, num) => num > max ? num : max);
}

function solution(input) {
  return findMax(input);
}`,
    },
    testCases: [
      { id: '1', input: '[1, 5, 3, 9, 2]', expectedOutput: '9', description: 'Basic array' },
      { id: '2', input: '[-5, -2, -10]', expectedOutput: '-2', description: 'Negative numbers' },
      { id: '3', input: '[42]', expectedOutput: '42', description: 'Single element' },
      { id: '4', input: '[3.14, 2.71, 1.41]', expectedOutput: '3.14', description: 'Decimals' },
      { id: '5', input: '[]', expectedOutput: 'undefined', description: 'Empty array', isHidden: true },
    ],
    hints: [
      'Use Math.max() with spread operator (...arr)',
      'Or use reduce() to compare each element',
      'Handle empty array edge case',
    ],
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'js-3',
    title: 'Fibonacci Sequence',
    description: 'Write a function that returns the nth Fibonacci number. The sequence starts with 0, 1, 1, 2, 3, 5, 8, 13...',
    difficulty: 'medium',
    category: 'JavaScript',
    tags: ['recursion', 'dynamic-programming', 'algorithms'],
    starterCode: {
      javascript: `function fibonacci(n) {
  // Your code here
}

// Test cases
console.log(fibonacci(0)); // 0
console.log(fibonacci(1)); // 1
console.log(fibonacci(5)); // 5
console.log(fibonacci(10)); // 55

function solution(input) {
  return fibonacci(input);
}`,
    },
    solution: {
      javascript: `function fibonacci(n) {
  if (n <= 1) return n;
  
  let a = 0, b = 1;
  for (let i = 2; i <= n; i++) {
    [a, b] = [b, a + b];
  }
  return b;
}

// Recursive with memoization
function fibonacci(n, memo = {}) {
  if (n <= 1) return n;
  if (memo[n]) return memo[n];
  return memo[n] = fibonacci(n - 1, memo) + fibonacci(n - 2, memo);
}

function solution(input) {
  return fibonacci(input);
}`,
    },
    testCases: [
      { id: '1', input: '0', expectedOutput: '0', description: 'Base case 0' },
      { id: '2', input: '1', expectedOutput: '1', description: 'Base case 1' },
      { id: '3', input: '5', expectedOutput: '5', description: 'Fibonacci(5)' },
      { id: '4', input: '10', expectedOutput: '55', description: 'Fibonacci(10)' },
      { id: '5', input: '15', expectedOutput: '610', description: 'Fibonacci(15)', isHidden: true },
    ],
    hints: [
      'Base cases: fibonacci(0) = 0, fibonacci(1) = 1',
      'Iterative approach is more efficient than naive recursion',
      'Use memoization to optimize recursive solution',
    ],
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'react-1',
    title: 'Counter Component',
    description: 'Create a Counter component with increment, decrement, and reset buttons. Display the current count.',
    difficulty: 'easy',
    category: 'React',
    tags: ['hooks', 'state', 'components', 'basics'],
    starterCode: {
      react: `import { useState } from 'react';

function Counter() {
  // Your code here
  return (
    <div>
      <h1>Count: 0</h1>
      <button>Increment</button>
      <button>Decrement</button>
      <button>Reset</button>
    </div>
  );
}

export default Counter;`,
      css: `.counter {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 24px;
  font-family: system-ui, sans-serif;
}

.counter h1 {
  margin: 0;
  font-size: 2.5rem;
  color: #333;
}

.counter button {
  padding: 8px 16px;
  font-size: 1rem;
  border: none;
  border-radius: 4px;
  background: #007bff;
  color: white;
  cursor: pointer;
  transition: background 0.2s;
}

.counter button:hover {
  background: #0056b3;
}

.counter button:last-child {
  background: #dc3545;
}

.counter button:last-child:hover {
  background: #c82333;
}

.counter button:nth-child(3) {
  background: #6c757d;
}

.counter button:nth-child(3):hover {
  background: #5a6268;
}`,
    },
    solution: {
      react: `import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div className="counter">
      <h1>Count: {count}</h1>
      <button onClick={() => setCount(count + 1)}>Increment</button>
      <button onClick={() => setCount(count - 1)}>Decrement</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}

export default Counter;`,
      css: `.counter {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 24px;
  font-family: system-ui, sans-serif;
}

.counter h1 {
  margin: 0;
  font-size: 2.5rem;
  color: #333;
}

.counter button {
  padding: 8px 16px;
  font-size: 1rem;
  border: none;
  border-radius: 4px;
  background: #007bff;
  color: white;
  cursor: pointer;
  transition: background 0.2s;
}

.counter button:hover {
  background: #0056b3;
}

.counter button:last-child {
  background: #dc3545;
}

.counter button:last-child:hover {
  background: #c82333;
}

.counter button:nth-child(3) {
  background: #6c757d;
}

.counter button:nth-child(3):hover {
  background: #5a6268;
}`,
    },
    testCases: [
      { id: '1', input: '', expectedOutput: '', description: 'Component renders without error' },
    ],
    hints: [
      'Use useState hook to manage count state',
      'Create handler functions for each button',
      'Attach onClick handlers to buttons',
    ],
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'react-2',
    title: 'Todo Application',
    description: 'Build a todo application with create, read, update, and delete operations. Use immutable state updates to add tasks, toggle completion, edit task text, and remove tasks.',
    difficulty: 'medium',
    category: 'React',
    tags: ['crud', 'immutable-state', 'hooks', 'lists', 'forms'],
    starterCode: {
      react: `import { useState } from 'react';

function TodoApplication() {
  // Your code here
  return (
    <div className="todo-app">
      <h1>My Todos</h1>
      <form>
        <input type="text" placeholder="Add a todo..." />
        <button type="submit">Add</button>
      </form>
      <ul>
        {/* Render todos here */}
      </ul>
    </div>
  );
}

export default TodoApplication;`,
      css: `.todo-app {
  max-width: 500px;
  margin: 0 auto;
  padding: 24px;
  font-family: system-ui, sans-serif;
}

.todo-app h1 {
  text-align: center;
  color: #333;
}

.todo-app form {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
}

.todo-app input {
  flex: 1;
  padding: 10px;
  font-size: 1rem;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.todo-app button[type="submit"] {
  padding: 10px 20px;
  background: #28a745;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.todo-app button[type="submit"]:hover {
  background: #218838;
}

.todo-app ul {
  list-style: none;
  padding: 0;
}

.todo-app li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-bottom: 1px solid #eee;
}

.todo-app li.completed span {
  text-decoration: line-through;
  color: #999;
}

.todo-app .delete-btn {
  margin-left: auto;
  background: #dc3545;
  color: white;
  border: none;
  padding: 4px 12px;
  border-radius: 4px;
  cursor: pointer;
}`,
    },
    solution: {
      react: `import { useState } from 'react';

function TodoApplication() {
  const [todos, setTodos] = useState([]);
  const [input, setInput] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');

  const addTodo = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    setTodos((current) => [...current, { id: Date.now(), text: input.trim(), completed: false }]);
    setInput('');
  };

  const toggleTodo = (id) => {
    setTodos((current) => current.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id) => {
    setTodos((current) => current.filter(todo => todo.id !== id));
  };

  const beginEdit = (todo) => {
    setEditingId(todo.id);
    setEditText(todo.text);
  };

  const saveEdit = (id) => {
    const text = editText.trim();
    if (!text) return;
    setTodos((current) => current.map(todo =>
      todo.id === id ? { ...todo, text } : todo
    ));
    setEditingId(null);
    setEditText('');
  };

  return (
    <div className="todo-app">
      <h1>My Todos</h1>
      <form onSubmit={addTodo}>
        <input 
          type="text" 
          placeholder="Add a todo..." 
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit">Add</button>
      </form>
      <ul>
        {todos.map(todo => (
          <li key={todo.id} className={todo.completed ? 'completed' : ''}>
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleTodo(todo.id)}
            />
            {editingId === todo.id ? (
              <form onSubmit={(event) => { event.preventDefault(); saveEdit(todo.id); }}>
                <input value={editText} onChange={(event) => setEditText(event.target.value)} />
                <button type="submit">Save</button>
                <button type="button" onClick={() => setEditingId(null)}>Cancel</button>
              </form>
            ) : (
              <>
                <span>{todo.text}</span>
                <button type="button" onClick={() => beginEdit(todo)}>Edit</button>
              </>
            )}
            <button type="button" className="delete-btn" onClick={() => deleteTodo(todo.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default TodoApplication;`,
      css: `.todo-app {
  max-width: 500px;
  margin: 0 auto;
  padding: 24px;
  font-family: system-ui, sans-serif;
}

.todo-app h1 {
  text-align: center;
  color: #333;
}

.todo-app form {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
}

.todo-app input {
  flex: 1;
  padding: 10px;
  font-size: 1rem;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.todo-app button[type="submit"] {
  padding: 10px 20px;
  background: #28a745;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.todo-app button[type="submit"]:hover {
  background: #218838;
}

.todo-app ul {
  list-style: none;
  padding: 0;
}

.todo-app li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-bottom: 1px solid #eee;
}

.todo-app li.completed span {
  text-decoration: line-through;
  color: #999;
}

.todo-app .delete-btn {
  margin-left: auto;
  background: #dc3545;
  color: white;
  border: none;
  padding: 4px 12px;
  border-radius: 4px;
  cursor: pointer;
}`,
    },
    testCases: [
      { id: '1', input: 'Add a task', expectedOutput: 'Task appears in the list', description: 'Create and read a todo' },
      { id: '2', input: 'Toggle a task and edit its text', expectedOutput: 'Completion and text update without mutating prior state', description: 'Update a todo immutably' },
      { id: '3', input: 'Delete a task', expectedOutput: 'Task is removed from the list', description: 'Delete a todo' },
    ],
    hints: [
      'Keep the todo array in state and use functional state updates when deriving from the previous value',
      'Use map to update a matching todo and filter to delete one',
      'Track the todo id being edited and save a trimmed, non-empty replacement value',
      'Give each todo a stable unique id and use it as the React key',
    ],
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'react-3',
    title: 'API Fetching with Async/Await',
    description: 'Fetch users from GET /api/practice/users using async/await inside useEffect. Show loading, error, and success states, and render data.users. See the formatted and raw API response examples below.',
    difficulty: 'medium',
    category: 'React',
    tags: ['hooks', 'effects', 'async', 'api', 'conditional-rendering'],
    apiResponses: [
      {
        label: 'Successful user list',
        endpoint: 'GET /api/practice/users',
        status: 200,
        body: {
          users: [
            { id: 1, firstName: 'Avery', lastName: 'Johnson', name: 'Avery Johnson', email: 'avery.johnson@example.test', phone: '555-0101' },
            { id: 2, firstName: 'Morgan', lastName: 'Lee', name: 'Morgan Lee', email: 'morgan.lee@example.test', phone: '555-0102' },
            { id: 3, firstName: 'Jordan', lastName: 'Davis', name: 'Jordan Davis', email: 'jordan.davis@example.test', phone: '555-0103' },
            { id: 4, firstName: 'Riley', lastName: 'Patel', name: 'Riley Patel', email: 'riley.patel@example.test', phone: '555-0104' },
            { id: 5, firstName: 'Casey', lastName: 'Nguyen', name: 'Casey Nguyen', email: 'casey.nguyen@example.test', phone: '555-0105' },
          ],
        },
      },
    ],
    starterCode: {
      react: `import { useState, useEffect } from 'react';

function UserList() {
  // Your code here
  // GET /api/practice/users returns { users: [{ id, firstName, lastName, name, email, phone }] }.
  return (
    <div className="user-list">
      <h1>Users</h1>
      {/* Render loading, error, or user list */}
    </div>
  );
}

export default UserList;`,
      css: `.user-list {
  max-width: 600px;
  margin: 0 auto;
  padding: 24px;
  font-family: system-ui, sans-serif;
}

.user-list h1 {
  text-align: center;
  color: #333;
}

.user-list .loading,
.user-list .error {
  text-align: center;
  padding: 40px;
  font-size: 1.2rem;
}

.user-list .error {
  color: #dc3545;
}

.user-list ul {
  list-style: none;
  padding: 0;
}

.user-list li {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border: 1px solid #eee;
  border-radius: 8px;
  margin-bottom: 12px;
  background: #fafafa;
}

.user-list .avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #007bff;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1.2rem;
}

.user-list .user-info h3 {
  margin: 0 0 4px 0;
  color: #333;
}

.user-list .user-info p {
  margin: 0;
  color: #666;
  font-size: 0.9rem;
}`,
    },
    solution: {
      react: `import { useState, useEffect } from 'react';

function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch('/api/practice/users', { signal: controller.signal });
        if (!response.ok) throw new Error('Failed to fetch users');
        const data = await response.json();
        setUsers(data.users);
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchUsers();
    return () => controller.abort();
  }, []);

  if (loading) return <div className="loading">Loading users...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="user-list">
      <h1>Users</h1>
      <ul>
        {users.map(user => (
          <li key={user.id}>
            <div className="avatar">
              {user.name.charAt(0)}
            </div>
            <div className="user-info">
              <h3>{user.name}</h3>
              <p>{user.email} • {user.phone}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default UserList;`,
      css: `.user-list {
  max-width: 600px;
  margin: 0 auto;
  padding: 24px;
  font-family: system-ui, sans-serif;
}

.user-list h1 {
  text-align: center;
  color: #333;
}

.user-list .loading,
.user-list .error {
  text-align: center;
  padding: 40px;
  font-size: 1.2rem;
}

.user-list .error {
  color: #dc3545;
}

.user-list ul {
  list-style: none;
  padding: 0;
}

.user-list li {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border: 1px solid #eee;
  border-radius: 8px;
  margin-bottom: 12px;
  background: #fafafa;
}

.user-list .avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #007bff;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1.2rem;
}

.user-list .user-info h3 {
  margin: 0 0 4px 0;
  color: #333;
}

.user-list .user-info p {
  margin: 0;
  color: #666;
  font-size: 0.9rem;
}`,
    },
    testCases: [
      { id: '1', input: '', expectedOutput: '', description: 'Component fetches and displays users' },
    ],
    hints: [
      'Use useEffect for side effects (data fetching)',
      'Use useState for users, loading, and error states',
      'Handle loading, error, and success states in render',
      'Use optional chaining for user properties',
    ],
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'react-4',
    title: 'Accordion',
    description: 'Build an accordion that expands one answer at a time and lets users collapse an open answer.',
    difficulty: 'easy',
    category: 'React',
    tags: ['hooks', 'state', 'events', 'accessibility'],
    starterCode: {
      react: `import { useState } from 'react';

const faqs = [
  { id: 1, question: 'What is React?', answer: 'A library for building user interfaces.' },
  { id: 2, question: 'What is a component?', answer: 'A reusable piece of a user interface.' },
  { id: 3, question: 'What is state?', answer: 'Data that can change over time and update the UI.' },
];

function FAQAccordion() {
  const [openId, setOpenId] = useState(null);

  return (
    <section className="faq">
      <h1>Frequently Asked Questions</h1>
      {faqs.map((faq) => (
        <article className="faq-item" key={faq.id}>
          <button type="button" aria-expanded={false}>
            {faq.question}
          </button>
        </article>
      ))}
    </section>
  );
}

export default FAQAccordion;`,
      css: `.faq {
  max-width: 620px;
  margin: 24px auto;
  padding: 24px;
  color: #181818;
  font-family: system-ui, sans-serif;
}

.faq h1 {
  margin: 0 0 20px;
  font-size: 1.6rem;
}

.faq-item {
  border-top: 1px solid #ddd;
}

.faq-item button {
  width: 100%;
  padding: 16px 0;
  border: 0;
  background: transparent;
  color: inherit;
  text-align: left;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.faq-item p {
  margin: 0;
  padding: 0 0 16px;
  color: #555;
  line-height: 1.5;
}`,
    },
    solution: {
      react: `import { useState } from 'react';

const faqs = [
  { id: 1, question: 'What is React?', answer: 'A library for building user interfaces.' },
  { id: 2, question: 'What is a component?', answer: 'A reusable piece of a user interface.' },
  { id: 3, question: 'What is state?', answer: 'Data that can change over time and update the UI.' },
];

function FAQAccordion() {
  const [openId, setOpenId] = useState(null);

  return (
    <section className="faq">
      <h1>Frequently Asked Questions</h1>
      {faqs.map((faq) => {
        const isOpen = openId === faq.id;
        return (
          <article className="faq-item" key={faq.id}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : faq.id)}
            >
              {faq.question}
              <span>{isOpen ? '−' : '+'}</span>
            </button>
            {isOpen && <p>{faq.answer}</p>}
          </article>
        );
      })}
    </section>
  );
}

export default FAQAccordion;`,
      css: `.faq {
  max-width: 620px;
  margin: 24px auto;
  padding: 24px;
  color: #181818;
  font-family: system-ui, sans-serif;
}

.faq h1 {
  margin: 0 0 20px;
  font-size: 1.6rem;
}

.faq-item {
  border-top: 1px solid #ddd;
}

.faq-item button {
  display: flex;
  width: 100%;
  justify-content: space-between;
  padding: 16px 0;
  border: 0;
  background: transparent;
  color: inherit;
  text-align: left;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.faq-item p {
  margin: 0;
  padding: 0 0 16px;
  color: #555;
  line-height: 1.5;
}`,
    },
    testCases: [
      { id: '1', input: '', expectedOutput: '', description: 'Accordion renders all questions' },
      { id: '2', input: '', expectedOutput: '', description: 'Clicking a question toggles its answer' },
    ],
    hints: [
      'Store the id of the currently open question in state',
      'Toggle the id between the clicked question and null',
      'Use aria-expanded to communicate each answer state',
    ],
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'react-5',
    title: 'Debounced Search',
    description: 'Build a product search that waits 300 milliseconds after typing before filtering results. Cancel the previous timer when the query changes or the component unmounts.',
    difficulty: 'medium',
    category: 'React',
    tags: ['useEffect', 'closures', 'timers', 'debouncing', 'cleanup'],
    starterCode: {
      react: `import { useEffect, useState } from 'react';

const products = [
  { id: 1, name: 'Notebook', category: 'Stationery', price: 4.5 },
  { id: 2, name: 'Desk lamp', category: 'Home', price: 24 },
  { id: 3, name: 'Pen set', category: 'Stationery', price: 8 },
  { id: 4, name: 'Water bottle', category: 'Outdoors', price: 16 },
];

function DebouncedSearch() {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    // Schedule the query update and clear the timer during cleanup.
  }, [query]);

  const normalizedQuery = debouncedQuery.trim().toLowerCase();
  const visibleProducts = products;

  return (
    <section className="product-search">
      <h1>Products</h1>
      <input
        type="search"
        placeholder="Search after a short pause..."
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <p aria-live="polite">Results update after you pause typing.</p>
      <ul>
        {visibleProducts.map((product) => (
          <li key={product.id}>
            <span>{product.name}</span>
            <span>{product.category}</span>
            <strong>\${product.price.toFixed(2)}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default DebouncedSearch;`,
      css: `.product-search {
  max-width: 640px;
  margin: 24px auto;
  padding: 24px;
  color: #181818;
  font-family: system-ui, sans-serif;
}

.product-search input {
  box-sizing: border-box;
  width: 100%;
  padding: 12px;
  border: 1px solid #ccc;
  border-radius: 6px;
  font: inherit;
}

.product-search ul {
  padding: 0;
  list-style: none;
}

.product-search li {
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 12px;
  padding: 14px 0;
  border-bottom: 1px solid #ddd;
}

.product-search li span:nth-child(2) {
  color: #666;
}`,
    },
    solution: {
      react: `import { useEffect, useState } from 'react';

const products = [
  { id: 1, name: 'Notebook', category: 'Stationery', price: 4.5 },
  { id: 2, name: 'Desk lamp', category: 'Home', price: 24 },
  { id: 3, name: 'Pen set', category: 'Stationery', price: 8 },
  { id: 4, name: 'Water bottle', category: 'Outdoors', price: 16 },
];

function DebouncedSearch() {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const timeoutId = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(timeoutId);
  }, [query]);

  const normalizedQuery = debouncedQuery.trim().toLowerCase();
  const visibleProducts = products.filter((product) => {
    const searchableText = (product.name + ' ' + product.category).toLowerCase();
    return searchableText.includes(normalizedQuery);
  });

  return (
    <section className="product-search">
      <h1>Products</h1>
      <input
        type="search"
        placeholder="Search after a short pause..."
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <p aria-live="polite">Results for: {debouncedQuery || 'all products'}</p>
      {visibleProducts.length > 0 ? (
        <ul>
          {visibleProducts.map((product) => (
            <li key={product.id}>
              <span>{product.name}</span>
              <span>{product.category}</span>
              <strong>\${product.price.toFixed(2)}</strong>
            </li>
          ))}
        </ul>
      ) : (
        <p>No products found.</p>
      )}
    </section>
  );
}

export default DebouncedSearch;`,
      css: `.product-search {
  max-width: 640px;
  margin: 24px auto;
  padding: 24px;
  color: #181818;
  font-family: system-ui, sans-serif;
}

.product-search input {
  box-sizing: border-box;
  width: 100%;
  padding: 12px;
  border: 1px solid #ccc;
  border-radius: 6px;
  font: inherit;
}

.product-search ul {
  padding: 0;
  list-style: none;
}

.product-search li {
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 12px;
  padding: 14px 0;
  border-bottom: 1px solid #ddd;
}

.product-search li span:nth-child(2) {
  color: #666;
}`,
    },
    testCases: [
      { id: '1', input: 'Type "lamp" and pause for 300 ms', expectedOutput: 'Desk lamp is shown after the delay', description: 'Search waits for typing to pause' },
      { id: '2', input: 'Type multiple characters quickly', expectedOutput: 'Only the last scheduled timer updates the results', description: 'Previous timers are cleaned up' },
      { id: '3', input: 'Search for an unknown product', expectedOutput: 'A no-results message is shown', description: 'Empty results are handled' },
    ],
    hints: [
      'Store the immediate input separately from the debounced query',
      'Create a timeout in useEffect and return clearTimeout as cleanup',
      'The effect closure should use the query from the render that scheduled its timer',
      'Normalize the debounced query before filtering',
    ],
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'react-6',
    title: 'Interactive Content Tabs',
    description: 'Create a tab component that switches between three panels and marks the active tab accessibly.',
    difficulty: 'medium',
    category: 'React',
    tags: ['hooks', 'state', 'conditional-rendering', 'accessibility'],
    starterCode: {
      react: `import { useState } from 'react';

const sections = [
  { id: 'overview', label: 'Overview', content: 'A quick introduction to the topic.' },
  { id: 'features', label: 'Features', content: 'Explore the key features and tools.' },
  { id: 'resources', label: 'Resources', content: 'Find guides and useful references.' },
];

function ContentTabs() {
  const [activeId, setActiveId] = useState('overview');
  const activeSection = sections[0];

  return (
    <section className="content-tabs">
      <h1>Getting Started</h1>
      <div className="tab-list" role="tablist">
        {sections.map((section) => (
          <button key={section.id} type="button" role="tab">
            {section.label}
          </button>
        ))}
      </div>
      <div role="tabpanel">
        <h2>{activeSection.label}</h2>
        <p>{activeSection.content}</p>
      </div>
    </section>
  );
}

export default ContentTabs;`,
      css: `.content-tabs {
  max-width: 640px;
  margin: 24px auto;
  padding: 24px;
  color: #181818;
  font-family: system-ui, sans-serif;
}

.tab-list {
  display: flex;
  gap: 8px;
  border-bottom: 1px solid #ddd;
}

.tab-list button {
  padding: 10px 12px;
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: #555;
  font: inherit;
  cursor: pointer;
}

.tab-list button[aria-selected="true"] {
  border-bottom-color: #111;
  color: #111;
}

.content-tabs [role="tabpanel"] {
  min-height: 120px;
  padding: 20px 4px;
}`,
    },
    solution: {
      react: `import { useState } from 'react';

const sections = [
  { id: 'overview', label: 'Overview', content: 'A quick introduction to the topic.' },
  { id: 'features', label: 'Features', content: 'Explore the key features and tools.' },
  { id: 'resources', label: 'Resources', content: 'Find guides and useful references.' },
];

function ContentTabs() {
  const [activeId, setActiveId] = useState('overview');
  const activeSection = sections.find((section) => section.id === activeId) || sections[0];

  return (
    <section className="content-tabs">
      <h1>Getting Started</h1>
      <div className="tab-list" role="tablist" aria-label="Getting started sections">
        {sections.map((section) => (
          <button
            key={section.id}
            id={'tab-' + section.id}
            type="button"
            role="tab"
            aria-selected={activeId === section.id}
            aria-controls={'panel-' + section.id}
            onClick={() => setActiveId(section.id)}
          >
            {section.label}
          </button>
        ))}
      </div>
      <div
        id={'panel-' + activeSection.id}
        role="tabpanel"
        aria-labelledby={'tab-' + activeSection.id}
      >
        <h2>{activeSection.label}</h2>
        <p>{activeSection.content}</p>
      </div>
    </section>
  );
}

export default ContentTabs;`,
      css: `.content-tabs {
  max-width: 640px;
  margin: 24px auto;
  padding: 24px;
  color: #181818;
  font-family: system-ui, sans-serif;
}

.tab-list {
  display: flex;
  gap: 8px;
  border-bottom: 1px solid #ddd;
}

.tab-list button {
  padding: 10px 12px;
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: #555;
  font: inherit;
  cursor: pointer;
}

.tab-list button[aria-selected="true"] {
  border-bottom-color: #111;
  color: #111;
}

.content-tabs [role="tabpanel"] {
  min-height: 120px;
  padding: 20px 4px;
}`,
    },
    testCases: [
      { id: '1', input: 'overview', expectedOutput: 'Overview', description: 'The first tab is active by default' },
      { id: '2', input: 'features', expectedOutput: 'Features', description: 'Selecting a tab updates the panel' },
    ],
    hints: [
      'Keep the active section id in state',
      'Find the selected section to render its content',
      'Use aria-selected and aria-controls to describe the tab relationship',
    ],
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  ...reactInterviewQuestions,
  {
    id: 'js-4',
    title: 'Debounce Function',
    description: 'Implement a trailing-edge debounce function. The provided solution(input) harness calls your debounce implementation with timed calls and checks its results.',
    difficulty: 'hard',
    category: 'JavaScript',
    tags: ['higher-order-functions', 'closures', 'async', 'performance'],
    starterCode: {
      javascript: `function debounce(fn, wait) {
  // Your code here
}

async function solution(input) {
  const { wait, calls, settleAfter } = input;
  const results = [];
  const receiver = { results };
  const callback = function(...args) {
    if (this !== receiver) {
      results.push(['context lost']);
      return;
    }
    results.push(args);
  };
  const debounced = debounce(callback, wait);

  for (const call of calls) {
    if (call.delay > 0) {
      await new Promise((resolve) => setTimeout(resolve, call.delay));
    }
    debounced.apply(receiver, call.args);
  }

  await new Promise((resolve) => setTimeout(resolve, settleAfter));
  return JSON.stringify(results);
}`,
    },
    solution: {
      javascript: `function debounce(fn, wait) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), wait);
  };
}

async function solution(input) {
  const { wait, calls, settleAfter } = input;
  const results = [];
  const receiver = { results };
  const callback = function(...args) {
    if (this !== receiver) {
      results.push(['context lost']);
      return;
    }
    results.push(args);
  };
  const debounced = debounce(callback, wait);

  for (const call of calls) {
    if (call.delay > 0) {
      await new Promise((resolve) => setTimeout(resolve, call.delay));
    }
    debounced.apply(receiver, call.args);
  }

  await new Promise((resolve) => setTimeout(resolve, settleAfter));
  return JSON.stringify(results);
}`,
    },
    testCases: [
      {
        id: '1',
        input: '{"wait":60,"settleAfter":80,"calls":[{"delay":0,"args":["first"]},{"delay":10,"args":["second"]},{"delay":10,"args":["latest"]}]}',
        expectedOutput: '[["latest"]]',
        description: 'Only the last rapid call runs after the wait',
      },
      {
        id: '2',
        input: '{"wait":40,"settleAfter":60,"calls":[{"delay":0,"args":["first"]},{"delay":90,"args":["second"]}]}',
        expectedOutput: '[["first"],["second"]]',
        description: 'Calls separated by the wait each run',
      },
      {
        id: '3',
        input: '{"wait":50,"settleAfter":70,"calls":[{"delay":0,"args":["old",1]},{"delay":10,"args":["latest",2]}]}',
        expectedOutput: '[["latest",2]]',
        description: 'The latest arguments and this context are preserved',
      },
    ],
    hints: [
      'Use setTimeout and clearTimeout',
      'Return a function that captures timeoutId in closure',
      'Clear existing timeout on each call',
      'Use apply to preserve this context and arguments',
    ],
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  ...lldQuestions,
  ...javascriptUtilityQuestions,
];

export const categories = [...new Set(sampleQuestions.map(q => q.category))];

export function mergeSampleQuestions(existingQuestions: Question[]): Question[] {
  const sampleById = new Map(sampleQuestions.map((question) => [question.id, question]));
  let changed = false;
  const retainedQuestions: Question[] = [];

  for (const question of existingQuestions) {
    if ((question.category !== 'LLD' && question.category !== 'React' && question.category !== 'JavaScript') || question.isCustom) {
      retainedQuestions.push(question);
      continue;
    }

    const currentQuestion = sampleById.get(question.id);
    if (!currentQuestion) {
      if (question.category === 'LLD') {
        changed = true;
      } else {
        retainedQuestions.push(question);
      }
      continue;
    }

    retainedQuestions.push(currentQuestion);
    changed ||= currentQuestion !== question;
  }

  const existingIds = new Set(retainedQuestions.map((question) => question.id));
  const missingQuestions = sampleQuestions.filter((question) => !existingIds.has(question.id));

  if (missingQuestions.length > 0) changed = true;
  return changed ? [...retainedQuestions, ...missingQuestions] : existingQuestions;
}
export const difficulties = ['easy', 'medium', 'hard'] as const;