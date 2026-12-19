export type RandomPracticeMode = 'react' | 'web';
export type RandomPracticeTab = 'react' | 'html' | 'css' | 'javascript';

export interface RandomPracticeCode {
  react: string;
  html: string;
  css: string;
  javascript: string;
}

export interface RandomPracticeChallenge {
  id: string;
  title: string;
  mode: RandomPracticeMode;
  description: string;
  guidance: string[];
  starterCode: RandomPracticeCode;
}

export const webChallenges: RandomPracticeChallenge[] = [
  {
    id: 'web-profile-card',
    title: 'Build a Profile Card',
    mode: 'web',
    description: 'Create a profile card with a working follow button and a responsive layout.',
    guidance: [
      'Use semantic HTML and make the card readable on narrow screens.',
      'Toggle the follow button label and state when it is clicked.',
      'Give the button an obvious hover and focus state.',
    ],
    starterCode: {
      react: '',
      html: `<main class="profile-card">
  <div class="avatar" aria-hidden="true">JD</div>
  <p class="eyebrow">Product designer</p>
  <h1>Jordan Davis</h1>
  <p class="bio">Designing friendly tools for everyday work.</p>
  <button id="follow-button" type="button" aria-pressed="false">Follow</button>
  <p id="follow-status" role="status">Not following</p>
</main>`,
      css: `* {
  box-sizing: border-box;
}

body {
  min-height: 100vh;
  display: grid;
  place-items: center;
  margin: 0;
  background: #f3f5f8;
  font-family: system-ui, sans-serif;
}

.profile-card {
  width: min(100% - 32px, 360px);
  padding: 32px;
  border-radius: 20px;
  background: white;
  text-align: center;
  box-shadow: 0 16px 40px #1822301a;
}

.avatar {
  width: 76px;
  height: 76px;
  display: grid;
  place-items: center;
  margin: 0 auto 20px;
  border-radius: 50%;
  background: #e6eaff;
  color: #3949ab;
  font-size: 1.4rem;
  font-weight: 700;
}

.eyebrow {
  color: #606b7a;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

button {
  padding: 10px 24px;
  border: 0;
  border-radius: 999px;
  background: #3949ab;
  color: white;
  font: inherit;
  cursor: pointer;
}

button:focus-visible {
  outline: 3px solid #9fa8da;
  outline-offset: 3px;
}

#follow-status {
  min-height: 1.5em;
  color: #606b7a;
}`,
      javascript: `const button = document.querySelector('#follow-button');
const status = document.querySelector('#follow-status');

button.addEventListener('click', () => {
  const isFollowing = button.getAttribute('aria-pressed') === 'true';
  button.setAttribute('aria-pressed', String(!isFollowing));
  button.textContent = isFollowing ? 'Follow' : 'Following';
  status.textContent = isFollowing ? 'Not following' : 'You are following Jordan';
});`,
    },
  },
  {
    id: 'web-faq-accordion',
    title: 'Create an FAQ Accordion',
    mode: 'web',
    description: 'Build an accessible FAQ list where each question can reveal or hide its answer.',
    guidance: [
      'Use buttons for questions and keep aria-expanded in sync.',
      'Allow each answer to open independently.',
      'Make open and closed states visually distinct.',
    ],
    starterCode: {
      react: '',
      html: `<main class="faq">
  <p class="eyebrow">Help center</p>
  <h1>Frequently asked questions</h1>
  <section class="faq-item">
    <button class="faq-question" aria-expanded="false" aria-controls="answer-1">
      How do I create an account?
      <span aria-hidden="true">+</span>
    </button>
    <p class="faq-answer" id="answer-1" hidden>Create an account with your email address and a secure password.</p>
  </section>
  <section class="faq-item">
    <button class="faq-question" aria-expanded="false" aria-controls="answer-2">
      Can I change my plan later?
      <span aria-hidden="true">+</span>
    </button>
    <p class="faq-answer" id="answer-2" hidden>Yes. You can change or cancel your plan from account settings.</p>
  </section>
</main>`,
      css: `* {
  box-sizing: border-box;
}

body {
  margin: 0;
  padding: 32px 16px;
  background: #f6f7fb;
  color: #1d2433;
  font-family: system-ui, sans-serif;
}

.faq {
  max-width: 680px;
  margin: 0 auto;
  padding: 28px;
  border-radius: 18px;
  background: white;
  box-shadow: 0 12px 32px #1d24331a;
}

.eyebrow {
  color: #5b65c9;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.faq-item {
  border-top: 1px solid #e3e6ee;
}

.faq-question {
  width: 100%;
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 650;
  text-align: left;
  cursor: pointer;
}

.faq-answer {
  margin: 0 0 18px;
  color: #596273;
  line-height: 1.6;
}`,
      javascript: `document.querySelectorAll('.faq-question').forEach((button) => {
  button.addEventListener('click', () => {
    const answer = document.getElementById(button.getAttribute('aria-controls'));
    const isExpanded = button.getAttribute('aria-expanded') === 'true';

    button.setAttribute('aria-expanded', String(!isExpanded));
    answer.hidden = isExpanded;
    button.querySelector('span').textContent = isExpanded ? '+' : '-';
  });
});`,
    },
  },
  {
    id: 'web-tip-calculator',
    title: 'Make a Tip Calculator',
    mode: 'web',
    description: 'Create a small calculator that updates the tip and total from user input.',
    guidance: [
      'Handle empty, invalid, and negative bill amounts.',
      'Update the result when the tip percentage changes.',
      'Format money to two decimal places.',
    ],
    starterCode: {
      react: '',
      html: `<main class="calculator">
  <p class="eyebrow">Quick tool</p>
  <h1>Tip calculator</h1>
  <label for="bill">Bill amount</label>
  <div class="money-input"><span>$</span><input id="bill" type="number" min="0" step="0.01" value="42.50"></div>
  <label for="tip">Tip: <output id="tip-value">18%</output></label>
  <input id="tip" type="range" min="0" max="30" value="18">
  <div class="result"><span>Tip amount</span><strong id="tip-amount">$0.00</strong></div>
  <div class="result total"><span>Total</span><strong id="total">$0.00</strong></div>
</main>`,
      css: `* {
  box-sizing: border-box;
}

body {
  min-height: 100vh;
  display: grid;
  place-items: center;
  margin: 0;
  padding: 20px;
  background: #eef4f1;
  color: #17352b;
  font-family: system-ui, sans-serif;
}

.calculator {
  width: min(100%, 390px);
  padding: 28px;
  border-radius: 18px;
  background: white;
  box-shadow: 0 14px 36px #17352b1a;
}

.eyebrow {
  color: #21845f;
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
}

label {
  display: block;
  margin: 18px 0 8px;
  font-weight: 600;
}

.money-input {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border: 1px solid #ccd8d2;
  border-radius: 10px;
}

.money-input input {
  width: 100%;
  border: 0;
  font: inherit;
}

.money-input input:focus {
  outline: 0;
}

#tip {
  width: 100%;
  accent-color: #21845f;
}

.result {
  display: flex;
  justify-content: space-between;
  margin-top: 20px;
  color: #52635b;
}

.total {
  padding-top: 16px;
  border-top: 1px solid #e4ebe7;
  color: #17352b;
  font-size: 1.15rem;
}`,
      javascript: `const billInput = document.querySelector('#bill');
const tipInput = document.querySelector('#tip');

function updateTotal() {
  const bill = Math.max(0, Number(billInput.value) || 0);
  const tipPercent = Number(tipInput.value);
  const tip = bill * tipPercent / 100;

  document.querySelector('#tip-value').textContent = tipPercent + '%';
  document.querySelector('#tip-amount').textContent = '$' + tip.toFixed(2);
  document.querySelector('#total').textContent = '$' + (bill + tip).toFixed(2);
}

billInput.addEventListener('input', updateTotal);
tipInput.addEventListener('input', updateTotal);
updateTotal();`,
    },
  },
  {
    id: 'web-todo-list',
    title: 'Build a Todo List',
    mode: 'web',
    description: 'Add tasks to a list and let users remove a task when it is finished.',
    guidance: [
      'Submit the form with Enter or the Add button.',
      'Ignore empty or whitespace-only tasks.',
      'Create a remove button for every task.',
    ],
    starterCode: {
      react: '',
      html: `<main class="todo-app">
  <p class="eyebrow">Daily focus</p>
  <h1>My tasks</h1>
  <form id="todo-form">
    <label class="sr-only" for="todo-input">New task</label>
    <input id="todo-input" placeholder="Add a task..." autocomplete="off">
    <button type="submit">Add</button>
  </form>
  <ul id="todo-list">
    <li><span>Review today's notes</span><button class="remove" aria-label="Remove Review today's notes">×</button></li>
  </ul>
  <p id="empty-state" hidden>No tasks yet. Add one above.</p>
</main>`,
      css: `* {
  box-sizing: border-box;
}

body {
  min-height: 100vh;
  display: grid;
  place-items: center;
  margin: 0;
  padding: 20px;
  background: #f5f3ee;
  color: #292820;
  font-family: system-ui, sans-serif;
}

.todo-app {
  width: min(100%, 480px);
  padding: 28px;
  border-radius: 18px;
  background: white;
  box-shadow: 0 14px 36px #2928201a;
}

.eyebrow {
  color: #a45b2a;
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
}

form {
  display: flex;
  gap: 8px;
}

input {
  min-width: 0;
  flex: 1;
  padding: 10px 12px;
  border: 1px solid #d5d1c7;
  border-radius: 8px;
  font: inherit;
}

button {
  padding: 9px 16px;
  border: 0;
  border-radius: 8px;
  background: #a45b2a;
  color: white;
  font: inherit;
  cursor: pointer;
}

li {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #eeeae2;
}

button.remove {
  padding: 4px 10px;
  background: #f4e9e2;
  color: #823f20;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
}`,
      javascript: `const form = document.querySelector('#todo-form');
const input = document.querySelector('#todo-input');
const list = document.querySelector('#todo-list');
const emptyState = document.querySelector('#empty-state');

function updateEmptyState() {
  emptyState.hidden = list.children.length > 0;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const task = input.value.trim();
  if (!task) return;

  const item = document.createElement('li');
  const label = document.createElement('span');
  const remove = document.createElement('button');
  label.textContent = task;
  remove.type = 'button';
  remove.className = 'remove';
  remove.textContent = 'Remove';
  remove.setAttribute('aria-label', 'Remove ' + task);

  item.append(label, remove);
  list.append(item);
  input.value = '';
  updateEmptyState();
});

list.addEventListener('click', (event) => {
  if (event.target.matches('button.remove')) {
    event.target.closest('li').remove();
    updateEmptyState();
  }
});

updateEmptyState();`,
    },
  },
  {
    id: 'web-color-generator',
    title: 'Make a Color Generator',
    mode: 'web',
    description: 'Create a button that generates a random color and updates the page swatch.',
    guidance: [
      'Generate a valid six-digit hex color.',
      'Update both the swatch and the displayed color value.',
      'Keep the text readable against the swatch.',
    ],
    starterCode: {
      react: '',
      html: `<main class="color-tool">
  <p class="eyebrow">Tiny utility</p>
  <h1>Color generator</h1>
  <div id="swatch" class="swatch" aria-live="polite">
    <span id="color-value">#5965D8</span>
  </div>
  <button id="generate" type="button">Generate color</button>
</main>`,
      css: `* {
  box-sizing: border-box;
}

body {
  min-height: 100vh;
  display: grid;
  place-items: center;
  margin: 0;
  padding: 20px;
  background: #f1f2f7;
  color: #25283a;
  font-family: system-ui, sans-serif;
}

.color-tool {
  width: min(100%, 380px);
  padding: 26px;
  border-radius: 18px;
  background: white;
  text-align: center;
  box-shadow: 0 14px 36px #25283a1a;
}

.eyebrow {
  color: #5965d8;
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
}

.swatch {
  display: grid;
  min-height: 190px;
  place-items: center;
  margin: 20px 0;
  border-radius: 14px;
  background: #5965d8;
  color: white;
  font-size: 1.5rem;
  font-weight: 700;
}

button {
  padding: 11px 20px;
  border: 0;
  border-radius: 9px;
  background: #25283a;
  color: white;
  font: inherit;
  cursor: pointer;
}`,
      javascript: `const swatch = document.querySelector('#swatch');
const value = document.querySelector('#color-value');

function randomHexColor() {
  return '#' + Math.floor(Math.random() * 0x1000000)
    .toString(16)
    .padStart(6, '0')
    .toUpperCase();
}

document.querySelector('#generate').addEventListener('click', () => {
  const color = randomHexColor();
  swatch.style.backgroundColor = color;
  value.textContent = color;
});`,
    },
  },
];
