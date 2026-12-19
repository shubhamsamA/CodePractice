import type { TestCase } from '@/lib/types';

export interface LldTestResult {
  id: string;
  description?: string;
  expectedOutput: string;
  actual: string;
  passed: boolean;
}

export type LldRunnerProgress = 'loading' | 'running';

interface WorkerResults {
  results: Array<{ actual: string; error?: string }>;
  error?: string;
}

interface WorkerMessage extends WorkerResults {
  type?: 'progress' | 'result';
  stage?: LldRunnerProgress;
}

function runWorker(
  worker: Worker,
  payload: unknown,
  timeoutMs: number,
  onProgress?: (progress: LldRunnerProgress) => void
): Promise<WorkerResults> {
  return new Promise((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      worker.terminate();
      reject(new Error(`Execution timed out after ${Math.round(timeoutMs / 1000)} seconds.`));
    }, timeoutMs);

    worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
      if (event.data.type === 'progress') {
        if (event.data.stage) onProgress?.(event.data.stage);
        return;
      }

      window.clearTimeout(timeout);
      worker.terminate();
      if (event.data.error) {
        reject(new Error(event.data.error));
      } else {
        resolve(event.data);
      }
    };

    worker.onerror = (event) => {
      window.clearTimeout(timeout);
      worker.terminate();
      reject(new Error(event.message || 'The browser worker failed.'));
    };

    worker.postMessage(payload);
  });
}

function makeJavaScriptWorker(code: string, cases: TestCase[]): Worker {
  const source = `
    self.fetch = undefined;
    self.XMLHttpRequest = undefined;
    self.WebSocket = undefined;
    self.EventSource = undefined;
    self.importScripts = undefined;
    const __cases = ${JSON.stringify(cases.map(({ input }) => input))};
    try {
      ${code}
      const __results = __cases.map((input) => {
        try {
          return { actual: String(solution(input)) };
        } catch (error) {
          return { actual: '', error: String(error) };
        }
      });
      self.postMessage({ results: __results });
    } catch (error) {
      self.postMessage({ error: String(error) });
    }
  `;
  const objectUrl = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
  const worker = new Worker(objectUrl);
  worker.addEventListener('message', () => URL.revokeObjectURL(objectUrl), { once: true });
  worker.addEventListener('error', () => URL.revokeObjectURL(objectUrl), { once: true });
  return worker;
}

async function makeTypeScriptWorker(code: string, cases: TestCase[]): Promise<Worker> {
  const ts = await import('typescript');
  const { outputText, diagnostics = [] } = ts.transpileModule(code, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.None,
      strict: true,
    },
    reportDiagnostics: true,
  });
  const error = diagnostics.find((diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error);
  if (error) {
    throw new Error(ts.flattenDiagnosticMessageText(error.messageText, '\n'));
  }
  return makeJavaScriptWorker(outputText, cases);
}

async function runJavaScript(code: string, cases: TestCase[]): Promise<WorkerResults> {
  return runWorker(makeJavaScriptWorker(code, cases), null, 10_000);
}

async function runTypeScript(code: string, cases: TestCase[]): Promise<WorkerResults> {
  return runWorker(await makeTypeScriptWorker(code, cases), null, 10_000);
}

async function runPython(code: string, cases: TestCase[], onProgress?: (progress: LldRunnerProgress) => void) {
  const worker = new Worker('/workers/python-runner.js');
  return runWorker(worker, { code, cases: cases.map(({ input }) => input) }, 90_000, onProgress);
}

async function runCpp(code: string, cases: TestCase[], onProgress?: (progress: LldRunnerProgress) => void) {
  const worker = new Worker('/workers/cpp-runner.js');
  return runWorker(worker, { code, cases: cases.map(({ input }) => input) }, 120_000, onProgress);
}

export async function runLldTests(
  language: string,
  code: string,
  cases: TestCase[],
  onProgress?: (progress: LldRunnerProgress) => void
): Promise<LldTestResult[]> {
  if (cases.length === 0) {
    throw new Error('This design exercise has no executable scenarios yet.');
  }

  let response: WorkerResults;
  switch (language) {
    case 'javascript':
      response = await runJavaScript(code, cases);
      break;
    case 'typescript':
      response = await runTypeScript(code, cases);
      break;
    case 'python':
      response = await runPython(code, cases, onProgress);
      break;
    case 'cpp':
      response = await runCpp(code, cases, onProgress);
      break;
    default:
      throw new Error(`${language} has editor support, but no browser runner.`);
  }

  if (response.results.length !== cases.length) {
    throw new Error('The runtime returned an incomplete set of test results.');
  }

  return cases.map((testCase, index) => {
    const result = response.results[index];
    const actual = result.error ? `Error: ${result.error}` : result.actual;
    return {
      id: testCase.id,
      description: testCase.description,
      expectedOutput: testCase.expectedOutput,
      actual,
      passed: !result.error && actual.trim() === testCase.expectedOutput.trim(),
    };
  });
}
