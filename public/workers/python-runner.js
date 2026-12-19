const pyodideVersion = '0.28.3';
const pyodideBaseUrl = `https://cdn.jsdelivr.net/pyodide/v${pyodideVersion}/full/`;

self.onmessage = async ({ data }) => {
  try {
    self.postMessage({ type: 'progress', stage: 'loading' });
    importScripts(`${pyodideBaseUrl}pyodide.js`);
    const pyodide = await loadPyodide({ indexURL: pyodideBaseUrl });
    self.postMessage({ type: 'progress', stage: 'running' });

    const output = [];
    pyodide.setStdout({ batched: (line) => output.push(line) });
    self.fetch = undefined;
    self.XMLHttpRequest = undefined;
    self.WebSocket = undefined;
    self.EventSource = undefined;

    const source = `
${data.code}
import base64 as __base64
__cases = ${JSON.stringify(data.cases)}
for __index, __input in enumerate(__cases):
    try:
        __actual = str(solution(__input))
        __encoded = __base64.b64encode(__actual.encode("utf-8")).decode("ascii")
        print("__RESULT__" + str(__index) + ":" + __encoded)
    except BaseException as __error:
        __encoded = __base64.b64encode(str(__error).encode("utf-8")).decode("ascii")
        print("__ERROR__" + str(__index) + ":" + __encoded)
`;

    await pyodide.runPythonAsync(source);
    const results = output.flatMap((line) => {
      const marker = line.startsWith('__RESULT__') ? '__RESULT__' : line.startsWith('__ERROR__') ? '__ERROR__' : null;
      if (!marker) return [];
      const separatorIndex = line.indexOf(':', marker.length);
      const index = Number(line.slice(marker.length, separatorIndex));
      const actual = new TextDecoder().decode(Uint8Array.from(atob(line.slice(separatorIndex + 1)), (character) => character.charCodeAt(0)));
      return [{ index, result: { actual, ...(marker === '__ERROR__' ? { error: actual } : {}) } }];
    }).sort((left, right) => left.index - right.index).map(({ result }) => result);

    self.postMessage({ results });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : String(error) });
  }
};
