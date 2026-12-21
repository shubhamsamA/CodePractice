import type { Question } from '@/lib/types';

const importedAt = '2026-12-21T00:00:00.000Z';

type JavaScriptUtilityQuestion = Pick<
  Question,
  'id' | 'title' | 'description' | 'difficulty' | 'tags' | 'starterCode' | 'solution' | 'testCases' | 'hints'
>;

function createJavaScriptQuestion(question: JavaScriptUtilityQuestion): Question {
  return {
    ...question,
    category: 'JavaScript',
    createdAt: importedAt,
    updatedAt: importedAt,
  };
}

export const javascriptUtilityQuestions: Question[] = [
  createJavaScriptQuestion({
    id: 'js-utility-1',
    title: 'Swap two numbers without a third variable',
    description: 'Write solution(input) to accept a JSON object with numeric a and b properties, swap their values without declaring a third variable, and return the pair as a JSON string.',
    difficulty: 'easy',
    tags: ['variables', 'destructuring', 'basics'],
    starterCode: {
      javascript: `function solution(input) {
  let { a, b } = input;
  // Swap a and b without declaring a third variable.
  // Return the swapped pair as a JSON string.
}`,
    },
    solution: {
      javascript: `function solution(input) {
  let { a, b } = input;
  [a, b] = [b, a];
  return JSON.stringify([a, b]);
}`,
    },
    testCases: [
      { id: 'js-utility-1-1', input: '{"a":3,"b":8}', expectedOutput: '[8,3]', description: 'Swap two positive numbers' },
      { id: 'js-utility-1-2', input: '{"a":-4,"b":0}', expectedOutput: '[0,-4]', description: 'Swap a negative number and zero' },
      { id: 'js-utility-1-3', input: '{"a":2.5,"b":-1.25}', expectedOutput: '[-1.25,2.5]', description: 'Swap decimal numbers' },
    ],
    hints: [
      'Array destructuring can assign multiple variables in one statement.',
      'Return the result with JSON.stringify so the test runner can compare it.',
    ],
  }),
  createJavaScriptQuestion({
    id: 'js-utility-2',
    title: 'Check whether a given value is an array',
    description: 'Write solution(input) to receive a parsed JSON value and return true if it is an array, or false otherwise.',
    difficulty: 'easy',
    tags: ['arrays', 'type-checking', 'basics'],
    starterCode: {
      javascript: `function solution(input) {
  const value = input;
  // Return whether value is an array.
}`,
    },
    solution: {
      javascript: `function solution(input) {
  const value = input;
  return Array.isArray(value);
}`,
    },
    testCases: [
      { id: 'js-utility-2-1', input: '[1,2,3]', expectedOutput: 'true', description: 'A non-empty array' },
      { id: 'js-utility-2-2', input: '[]', expectedOutput: 'true', description: 'An empty array' },
      { id: 'js-utility-2-3', input: '{"length":0}', expectedOutput: 'false', description: 'An object with a length property' },
      { id: 'js-utility-2-4', input: 'null', expectedOutput: 'false', description: 'Null is not an array' },
    ],
    hints: [
      'The typeof operator reports arrays as objects.',
      'Use the built-in Array.isArray method for a reliable check.',
    ],
  }),
  createJavaScriptQuestion({
    id: 'js-utility-3',
    title: 'Check whether a number is an integer',
    description: 'Write solution(input) to receive a parsed JSON value and return whether it is an integer number.',
    difficulty: 'easy',
    tags: ['numbers', 'type-checking', 'basics'],
    starterCode: {
      javascript: `function solution(input) {
  const value = input;
  // Return whether value is an integer number.
}`,
    },
    solution: {
      javascript: `function solution(input) {
  const value = input;
  return Number.isInteger(value);
}`,
    },
    testCases: [
      { id: 'js-utility-3-1', input: '42', expectedOutput: 'true', description: 'A positive integer' },
      { id: 'js-utility-3-2', input: '-7', expectedOutput: 'true', description: 'A negative integer' },
      { id: 'js-utility-3-3', input: '3.14', expectedOutput: 'false', description: 'A decimal number' },
      { id: 'js-utility-3-4', input: '"42"', expectedOutput: 'false', description: 'A numeric string' },
    ],
    hints: [
      'Check both the value and its type; numeric strings are not numbers.',
      'Number.isInteger handles whole numbers and decimals directly.',
    ],
  }),
  createJavaScriptQuestion({
    id: 'js-utility-4',
    title: 'Identify the data type, including null and arrays',
    description: 'Write solution(input) to return the data type of a JSON value. Return "null" for null and "array" for arrays instead of JavaScript typeof results. Use {"__type":"undefined"} to represent undefined.',
    difficulty: 'easy',
    tags: ['types', 'arrays', 'type-checking'],
    starterCode: {
      javascript: `function solution(input) {
  const value = input !== null && typeof input === 'object' && !Array.isArray(input) &&
    input.__type === 'undefined' && Object.keys(input).length === 1 ? undefined : input;
  // Return a useful type name, handling null and arrays explicitly.
}`,
    },
    solution: {
      javascript: `function solution(input) {
  const value = input !== null && typeof input === 'object' && !Array.isArray(input) &&
    input.__type === 'undefined' && Object.keys(input).length === 1 ? undefined : input;
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}`,
    },
    testCases: [
      { id: 'js-utility-4-1', input: 'null', expectedOutput: 'null', description: 'Null has its own type name' },
      { id: 'js-utility-4-2', input: '[1,2]', expectedOutput: 'array', description: 'An array has its own type name' },
      { id: 'js-utility-4-3', input: '{"name":"Ada"}', expectedOutput: 'object', description: 'A plain object' },
      { id: 'js-utility-4-4', input: '{"__type":"undefined"}', expectedOutput: 'undefined', description: 'The undefined value marker' },
    ],
    hints: [
      'Check for null before using typeof because typeof null is "object".',
      'Use Array.isArray before falling back to typeof.',
    ],
  }),
  createJavaScriptQuestion({
    id: 'js-utility-5',
    title: 'Count occurrences of each data type in an array',
    description: 'Write solution(input) to count the types present in a JSON array and return the counts as a JSON string. Use the marker {"__type":"undefined"} to represent an undefined array element. Report arrays as "array" and null as "null".',
    difficulty: 'medium',
    tags: ['arrays', 'types', 'counting'],
    starterCode: {
      javascript: `function solution(input) {
  const values = input;
  const counts = {};
  // Count each value type, including the undefined marker.
  // Return the counts as a JSON string.
}`,
    },
    solution: {
      javascript: `function solution(input) {
  const values = input;
  const counts = {};

  for (const value of values) {
    const isUndefinedMarker =
      value !== null &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      value.__type === 'undefined' &&
      Object.keys(value).length === 1;
    const type = isUndefinedMarker
      ? 'undefined'
      : value === null
        ? 'null'
        : Array.isArray(value)
          ? 'array'
          : typeof value;
    counts[type] = (counts[type] || 0) + 1;
  }

  return JSON.stringify(counts);
}`,
    },
    testCases: [
      {
        id: 'js-utility-5-1',
        input: '["x",1,null,[],{},true,{"__type":"undefined"},2]',
        expectedOutput: '{"string":1,"number":2,"null":1,"array":1,"object":1,"boolean":1,"undefined":1}',
        description: 'Count a mix of data types',
      },
      { id: 'js-utility-5-2', input: '[1,2,3]', expectedOutput: '{"number":3}', description: 'Count repeated types' },
      { id: 'js-utility-5-3', input: '[]', expectedOutput: '{}', description: 'An empty array has no type counts' },
    ],
    hints: [
      'Iterate over the values and determine a type label for each one.',
      'Handle null and arrays before using typeof.',
      'Use a plain object to accumulate counts by type.',
    ],
  }),
  createJavaScriptQuestion({
    id: 'js-utility-6',
    title: 'Remove null and undefined values from an array',
    description: 'Write solution(input) to remove null and undefined elements from a JSON array. Use {"__type":"undefined"} to represent undefined elements and return the remaining values as a JSON string.',
    difficulty: 'easy',
    tags: ['arrays', 'filter', 'nullish-values'],
    starterCode: {
      javascript: `function solution(input) {
  const values = input;
  // Keep every value except null and the undefined marker.
  // Return the filtered array as a JSON string.
}`,
    },
    solution: {
      javascript: `function solution(input) {
  const values = input;
  const isUndefinedMarker = (value) =>
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    value.__type === 'undefined' &&
    Object.keys(value).length === 1;

  return JSON.stringify(
    values.filter((value) => value !== null && !isUndefinedMarker(value))
  );
}`,
    },
    testCases: [
      {
        id: 'js-utility-6-1',
        input: '[1,null,{"__type":"undefined"},false,"",0]',
        expectedOutput: '[1,false,"",0]',
        description: 'Remove nullish values but keep other falsy values',
      },
      { id: 'js-utility-6-2', input: '[null,{"__type":"undefined"}]', expectedOutput: '[]', description: 'Remove all nullish values' },
      { id: 'js-utility-6-3', input: '[]', expectedOutput: '[]', description: 'An empty array remains empty' },
    ],
    hints: [
      'Use filter to create a new array without changing the original.',
      'Do not use Boolean as the filter condition: zero, false, and empty strings should remain.',
    ],
  }),
  createJavaScriptQuestion({
    id: 'js-utility-7',
    title: 'Check whether an object is empty',
    description: 'Write solution(input) to return true only for an empty plain object. Arrays, null, primitives, and objects with own enumerable properties should return false.',
    difficulty: 'easy',
    tags: ['objects', 'type-checking', 'basics'],
    starterCode: {
      javascript: `function solution(input) {
  const value = input;
  // Return whether value is an empty plain object.
}`,
    },
    solution: {
      javascript: `function solution(input) {
  const value = input;
  return value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    Object.keys(value).length === 0;
}`,
    },
    testCases: [
      { id: 'js-utility-7-1', input: '{}', expectedOutput: 'true', description: 'An empty object' },
      { id: 'js-utility-7-2', input: '{"value":null}', expectedOutput: 'false', description: 'An object with a property' },
      { id: 'js-utility-7-3', input: '[]', expectedOutput: 'false', description: 'An empty array is not an object for this task' },
      { id: 'js-utility-7-4', input: 'null', expectedOutput: 'false', description: 'Null is not an object' },
    ],
    hints: [
      'Guard against null and arrays before checking object keys.',
      'Object.keys returns the own enumerable property names.',
    ],
  }),
  createJavaScriptQuestion({
    id: 'js-utility-8',
    title: 'Create a shallow copy of an object',
    description: 'Write solution(input) to create and return a shallow copy of a JSON object as a JSON string. A shallow copy duplicates top-level properties but does not recursively clone nested values.',
    difficulty: 'easy',
    tags: ['objects', 'copying', 'spread-operator'],
    starterCode: {
      javascript: `function solution(input) {
  const value = input;
  // Create a shallow copy and return it as a JSON string.
}`,
    },
    solution: {
      javascript: `function solution(input) {
  const value = input;
  const copy = { ...value };
  return JSON.stringify(copy);
}`,
    },
    testCases: [
      {
        id: 'js-utility-8-1',
        input: '{"name":"Ada","profile":{"level":2}}',
        expectedOutput: '{"name":"Ada","profile":{"level":2}}',
        description: 'Copy primitive and nested properties',
      },
      { id: 'js-utility-8-2', input: '{}', expectedOutput: '{}', description: 'Copy an empty object' },
      { id: 'js-utility-8-3', input: '{"enabled":false,"count":0}', expectedOutput: '{"enabled":false,"count":0}', description: 'Preserve falsy property values' },
    ],
    hints: [
      'Object spread copies an object’s own enumerable properties.',
      'A shallow copy does not recursively copy nested objects.',
    ],
  }),
  createJavaScriptQuestion({
    id: 'js-utility-9',
    title: 'Deep clone a nested plain object',
    description: 'Write solution(input) to recursively clone a parsed JSON value containing nested plain objects and arrays. Return the clone as a JSON string.',
    difficulty: 'medium',
    tags: ['objects', 'recursion', 'arrays'],
    starterCode: {
      javascript: `function solution(input) {
  const value = input;
  // Recursively clone nested objects and arrays.
  // Return the clone as a JSON string.
}`,
    },
    solution: {
      javascript: `function solution(input) {
  const value = input;

  function deepClone(current) {
    if (Array.isArray(current)) {
      return current.map(deepClone);
    }
    if (current !== null && typeof current === 'object') {
      return Object.fromEntries(
        Object.entries(current).map(([key, nestedValue]) => [key, deepClone(nestedValue)])
      );
    }
    return current;
  }

  return JSON.stringify(deepClone(value));
}`,
    },
    testCases: [
      {
        id: 'js-utility-9-1',
        input: '{"user":{"name":"Ada","preferences":{"colors":["blue","green"]}}}',
        expectedOutput: '{"user":{"name":"Ada","preferences":{"colors":["blue","green"]}}}',
        description: 'Clone nested objects and arrays',
      },
      { id: 'js-utility-9-2', input: '{"items":[1,{"id":2}]}', expectedOutput: '{"items":[1,{"id":2}]}', description: 'Clone objects inside arrays' },
      { id: 'js-utility-9-3', input: '{"value":null}', expectedOutput: '{"value":null}', description: 'Preserve null values' },
    ],
    hints: [
      'Recursively map array elements and object property values.',
      'Return primitive values unchanged.',
      'JSON.parse and JSON.stringify alone are not the cloning algorithm for this challenge.',
    ],
  }),
  createJavaScriptQuestion({
    id: 'js-utility-10',
    title: 'Deeply freeze a nested plain object',
    description: 'Implement deepFreeze(value) so the object and all nested objects and arrays are frozen. solution(input) should parse the JSON object, call deepFreeze, and return true only if every nested value is frozen.',
    difficulty: 'medium',
    tags: ['objects', 'recursion', 'immutability'],
    starterCode: {
      javascript: `function deepFreeze(value) {
  // Freeze this value and recursively freeze nested objects and arrays.
  return value;
}

function solution(input) {
  const value = input;
  deepFreeze(value);
  // Return whether the full object tree is frozen.
}`,
    },
    solution: {
      javascript: `function deepFreeze(value) {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const nestedValue of Object.values(value)) {
      deepFreeze(nestedValue);
    }
  }
  return value;
}

function isDeeplyFrozen(value) {
  if (value === null || typeof value !== 'object') return true;
  return Object.isFrozen(value) && Object.values(value).every(isDeeplyFrozen);
}

function solution(input) {
  const value = input;
  deepFreeze(value);
  return isDeeplyFrozen(value);
}`,
    },
    testCases: [
      {
        id: 'js-utility-10-1',
        input: '{"user":{"settings":{"theme":"dark"}}}',
        expectedOutput: 'true',
        description: 'Freeze all nested objects',
      },
      {
        id: 'js-utility-10-2',
        input: '{"items":[{"id":1},{"id":2}]}',
        expectedOutput: 'true',
        description: 'Freeze nested arrays and their objects',
      },
      { id: 'js-utility-10-3', input: '{}', expectedOutput: 'true', description: 'Freeze an empty object' },
    ],
    hints: [
      'Object.freeze is shallow, so visit nested values recursively.',
      'Freeze the current object before traversing its values.',
      'Use Object.isFrozen to check the root and every nested object.',
    ],
  }),
];
