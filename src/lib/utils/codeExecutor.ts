import type { PreviewState, ConsoleLog } from '@/lib/types';

export interface ExecutionResult {
  html: string;
  errors: string[];
  consoleLogs: ConsoleLog[];
}

const babelStandaloneUrl = 'https://unpkg.com/@babel/standalone@7.26.0/babel.min.js';
const reactUrl = 'https://unpkg.com/react@18.3.1/umd/react.production.min.js';
const reactDomUrl = 'https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js';

let babelLoaded = false;
let reactLoaded = false;

async function loadScript(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${url}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = url;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load ${url}`));
    document.head.appendChild(script);
  });
}

async function ensureDependencies(): Promise<void> {
  if (!babelLoaded) {
    await loadScript(babelStandaloneUrl);
    babelLoaded = true;
  }
  if (!reactLoaded) {
    await Promise.all([
      loadScript(reactUrl),
      loadScript(reactDomUrl),
    ]);
    reactLoaded = true;
  }
}

export async function executeCode(
  html: string,
  css: string,
  javascript: string,
  reactCode: string,
  addConsoleLog: (log: ConsoleLog) => void
): Promise<ExecutionResult> {
  await ensureDependencies();
  
  const errors: string[] = [];
  const consoleLogs: ConsoleLog[] = [];
  
  const originalConsole = {
    log: console.log,
    error: console.error,
    warn: console.warn,
    info: console.info,
  };
  
  const captureConsole = (type: ConsoleLog['type']) => (...args: unknown[]) => {
    const message = args.map(arg => 
      typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
    ).join(' ');
    const log: ConsoleLog = { type, message, timestamp: Date.now() };
    consoleLogs.push(log);
    addConsoleLog(log);
    originalConsole[type](...args);
  };
  
  console.log = captureConsole('log');
  console.error = captureConsole('error');
  console.warn = captureConsole('warn');
  console.info = captureConsole('info');
  
  try {
    let transformedReact = reactCode;
    
    if (reactCode.trim()) {
      try {
        const babel = (window as any).Babel;
        if (babel && typeof babel.transform === 'function') {
          const cleanCode = reactCode
            .replace(/^import\s+.*?;\s*$/gm, '')
            .replace(/^import\s+.*?from\s+['"].*?['"];\s*$/gm, '');
          transformedReact = babel.transform(cleanCode, {
            presets: ['react'],
            filename: 'user-code.jsx',
          }).code;
        } else {
          transformedReact = reactCode;
        }
      } catch (babelError) {
        errors.push(`React transform error: ${babelError instanceof Error ? babelError.message : 'Unknown error'}`);
      }
    }
    
    const combinedJS = `
      ${javascript}
      ${transformedReact}
    `;
    
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    document.body.appendChild(iframe);
    
    const iframeDoc = iframe.contentDocument || iframe.contentWindow!.document;
    
    iframeDoc.open();
    iframeDoc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <style>${css}</style>
          <script src="${reactUrl}"></script>
          <script src="${reactDomUrl}"></script>
          <script>
            window.React = React;
            window.ReactDOM = ReactDOM;
            window.console = parent.console;
          </script>
        </head>
        <body>
          <div id="root">${html}</div>
          <script>
            try {
              ${combinedJS}
            } catch (e) {
              console.error('Execution error:', e.message);
            }
          </script>
        </body>
      </html>
    `);
    iframeDoc.close();
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const renderedHTML = iframeDoc.body.innerHTML;
    document.body.removeChild(iframe);
    
    return {
      html: renderedHTML,
      errors,
      consoleLogs,
    };
  } catch (error) {
    errors.push(`Execution error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    return { html: '', errors, consoleLogs };
  } finally {
    console.log = originalConsole.log;
    console.error = originalConsole.error;
    console.warn = originalConsole.warn;
    console.info = originalConsole.info;
  }
}

export function createPreviewHTML(
  html: string,
  css: string,
  javascript: string,
  reactCode: string
): string {
  return String.raw`
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <script src="${babelStandaloneUrl}"></script>
        <script src="${reactUrl}"></script>
        <script src="${reactDomUrl}"></script>
        <style>
          ${css}
          * { box-sizing: border-box; }
          body { margin: 0; padding: 16px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
        </style>
      </head>
      <body>
        <div id="root">${html}</div>
        <script>
          window.useState = React.useState;
          window.useEffect = React.useEffect;
          window.useRef = React.useRef;
          window.useCallback = React.useCallback;
          window.useMemo = React.useMemo;
          window.useContext = React.useContext;
          window.useReducer = React.useReducer;
        </script>
        <script type="text/javascript">
          (function () {
            try {
              let code = ${JSON.stringify(reactCode)};

              if (code && code.trim()) {
                ${javascript}

                code = code.replace(/\bimport\s+[\s\S]*?\bfrom\s+['"][^'"]+['"]\s*;?/g, '');
                code = code.replace(/\bimport\s+['"][^'"]+['"]\s*;?/g, '');

                let componentName = null;
                const namedExport = code.match(/export\s+default\s+(?:function\s+)?([A-Za-z_$][\w$]*)/);
                if (namedExport) componentName = namedExport[1];

                code = code.replace(/export\s+default\s+(?:function\s+)?([A-Za-z_$][\w$]*);?/g,
                  'window.__AppComponent__ = $1;');

                const inlineComponent = code.match(/export\s+default\s+(function|class)\s+([A-Za-z_$][\w$]*)/);
                if (inlineComponent) {
                  code = code.replace(/export\s+default\s+(function|class)/, '$1');
                }

                const transformed = Babel.transform(code, {
                  presets: ['react'],
                  filename: 'user-code.jsx'
                }).code;

                eval(transformed);

                if (!window.__AppComponent__ && inlineComponent) {
                  window.__AppComponent__ = window[inlineComponent[2]] || eval(inlineComponent[2]);
                }

                if (!window.__AppComponent__) {
                  throw new Error('Default export not found. Use: export default ComponentName;');
                }

                const rootElement = document.getElementById('root');
                if (ReactDOM.createRoot) {
                  ReactDOM.createRoot(rootElement).render(React.createElement(window.__AppComponent__));
                } else {
                  ReactDOM.render(React.createElement(window.__AppComponent__), rootElement);
                }
              } else {
                ${javascript}
              }
            } catch (error) {
              document.getElementById('root').innerHTML =
                '<pre style="color:#ff4d4f;padding:16px;white-space:pre-wrap">' +
                (error && error.message ? error.message : String(error)) + '</pre>';
            }
          })();
        </script>
      </body>
    </html>
  `;
}

export function runTests(
  code: string,
  testCases: Array<{ input: string; expectedOutput: string }>
): { passed: number; total: number; results: Array<{ input: string; expected: string; actual: string; passed: boolean }> } {
  const results = [];
  let passed = 0;
  
  for (const testCase of testCases) {
    try {
      const fn = new Function('input', `${code}\nreturn solution(input);`);
      const actual = fn(testCase.input);
      const testPassed = String(actual) === String(testCase.expectedOutput);
      
      if (testPassed) passed++;
      
      results.push({
        input: testCase.input,
        expected: testCase.expectedOutput,
        actual: String(actual),
        passed: testPassed,
      });
    } catch (error) {
      results.push({
        input: testCase.input,
        expected: testCase.expectedOutput,
        actual: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        passed: false,
      });
    }
  }
  
  return { passed, total: testCases.length, results };
}