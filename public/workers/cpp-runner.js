const packageBaseUrl = 'https://cdn.jsdelivr.net/npm/@live-codes/clang-wasm@0.3.0/';

self.onmessage = async ({ data }) => {
  try {
    self.postMessage({ type: 'progress', stage: 'loading' });
    importScripts(`${packageBaseUrl}dist/clang-wasm.global.js`);
    const compiler = await self.clangWasm.createCompiler('cpp', {
      baseUrl: `${packageBaseUrl}assets/`,
      std: 'gnu++20',
      maxAssetBytes: 128 * 1024 * 1024,
      onProgress: () => self.postMessage({ type: 'progress', stage: 'loading' }),
    });

    self.postMessage({ type: 'progress', stage: 'running' });
    const testCalls = data.cases.map((input, index) => (
      `std::cout << "__RESULT__${index}:" << solution(${JSON.stringify(input)}) << std::endl;`
    )).join('\n');
    const source = `
#include <iostream>
#include <string>
${data.code}
int main() {
  ${testCalls}
  return 0;
}`;
    const result = await compiler.run(source, '');
    compiler.dispose();

    if (result.errors.length > 0) {
      throw new Error(result.errors.join('\n'));
    }
    if (result.exitCode !== 0) {
      throw new Error(result.stderr || `Program exited with code ${result.exitCode}.`);
    }

    const outputLines = result.stdout.split(/\r?\n/);
    const results = data.cases.map((_, index) => {
      const prefix = `__RESULT__${index}:`;
      const line = outputLines.find((output) => output.startsWith(prefix));
      return { actual: line ? line.slice(prefix.length) : '', ...(line ? {} : { error: 'Program did not return a result for this test.' }) };
    });
    self.postMessage({ results });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : String(error) });
  }
};
