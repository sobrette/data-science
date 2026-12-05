/// <reference lib="webworker" />
/* Runs CPython (Pyodide) in a Web Worker so long-running code never freezes the UI and can be stopped. */

const PYODIDE_VERSION = '0.26.4';
const INDEX_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

type In =
  | { type: 'init' }
  | { type: 'run'; id: number; code: string; files: { name: string; content: string }[]; stdin: string };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let pyodide: any = null;
let readyPromise: Promise<void> | null = null;
const post = (m: unknown) => (self as unknown as DedicatedWorkerGlobalScope).postMessage(m);

async function init() {
  if (!readyPromise) {
    readyPromise = (async () => {
      post({ type: 'status', text: 'Downloading Python runtime (≈10 MB, cached after first load)…' });
      const mod = await import(/* @vite-ignore */ `${INDEX_URL}pyodide.mjs`);
      pyodide = await mod.loadPyodide({ indexURL: INDEX_URL });
      pyodide.setStdout({ batched: (text: string) => post({ type: 'stdout', text }) });
      pyodide.setStderr({ batched: (text: string) => post({ type: 'stderr', text }) });
      const info = pyodide.runPython('import sys; sys.version.split()[0]');
      post({ type: 'ready', version: info });
    })().catch((e) => {
      readyPromise = null;
      throw e;
    });
  }
  return readyPromise;
}

const PRELUDE = `
import os, warnings
os.environ.setdefault("MPLBACKEND", "AGG")
warnings.filterwarnings("ignore", message=".*non-interactive.*")
warnings.filterwarnings("ignore", message=r"(?s).*Pyarrow will become a required dependency")
`;

const EPILOGUE = `
def __dsa_collect_figures():
    import sys
    out = []
    if "matplotlib.pyplot" in sys.modules:
        import io, base64
        import matplotlib.pyplot as plt
        for num in plt.get_fignums():
            fig = plt.figure(num)
            buf = io.BytesIO()
            fig.savefig(buf, format="png", dpi=110, bbox_inches="tight")
            out.append(base64.b64encode(buf.getvalue()).decode())
        plt.close("all")
    return out
__dsa_collect_figures()
`;

self.onmessage = async (event: MessageEvent<In>) => {
  const msg = event.data;
  if (msg.type === 'init') {
    try {
      await init();
    } catch (e) {
      post({ type: 'fatal', text: `Could not load the Python runtime: ${(e as Error).message}. Python execution needs an internet connection the first time.` });
    }
    return;
  }
  if (msg.type === 'run') {
    try {
      await init();
    } catch (e) {
      post({ type: 'fatal', text: `Could not load the Python runtime: ${(e as Error).message}` });
      post({ type: 'done', id: msg.id, ok: false });
      return;
    }
    const lines = msg.stdin.split('\n');
    pyodide.setStdin({ stdin: () => (lines.length ? lines.shift() : null), autoEOF: true });
    for (const f of msg.files) pyodide.FS.writeFile(f.name, f.content);
    try {
      const pkgs = new Set<string>();
      await pyodide.loadPackagesFromImports(msg.code, {
        messageCallback: (m: string) => {
          const match = /Loading (.+)/.exec(m);
          if (match) post({ type: 'status', text: `Installing packages: ${match[1]}` });
        },
      });
      // zoneinfo is in the standard library, but the time-zone database ships separately as tzdata.
      if (/^\s*(import|from)\s+zoneinfo/m.test(msg.code)) {
        post({ type: 'status', text: 'Loading time-zone data…' });
        try {
          await pyodide.loadPackage('tzdata');
        } catch {
          /* zoneinfo will raise ZoneInfoNotFoundError, which explains the problem itself */
        }
      }
      if (/^\s*(import|from)\s+seaborn/m.test(msg.code)) {
        post({ type: 'status', text: 'Installing seaborn with micropip…' });
        await pyodide.loadPackage('micropip');
        await pyodide.runPythonAsync('import micropip\nawait micropip.install("seaborn")');
        pkgs.add('seaborn');
      }
      post({ type: 'status', text: 'Running…' });
      pyodide.runPython(PRELUDE);
      const started = performance.now();
      const result = await pyodide.runPythonAsync(msg.code, { filename: 'main.py' });
      const elapsed = performance.now() - started;
      let repr: string | null = null;
      if (result !== undefined && result !== null) {
        try {
          repr = pyodide.globals.get('repr')(result);
        } catch {
          repr = String(result);
        }
        if (result?.destroy) result.destroy();
      }
      const figs = pyodide.runPython(EPILOGUE);
      const images: string[] = figs.toJs ? figs.toJs() : [];
      figs.destroy?.();
      post({ type: 'done', id: msg.id, ok: true, repr, images, elapsed });
    } catch (e) {
      post({ type: 'error', text: cleanTraceback(String((e as Error).message ?? e)) });
      post({ type: 'done', id: msg.id, ok: false });
    }
  }
};

/** Remove Pyodide-internal frames so learners see a normal CPython-style traceback. */
function cleanTraceback(tb: string) {
  const lines = tb.split('\n');
  const out: string[] = [];
  let skip = false;
  for (const line of lines) {
    if (/File "\/lib\/python[^"]*\/_pyodide/.test(line) || /File "\/lib\/python[^"]*\/pyodide/.test(line)) {
      skip = true;
      continue;
    }
    if (skip && /^\s{4}/.test(line) && !/^\s{2}File/.test(line)) continue;
    skip = false;
    out.push(line);
  }
  return out.join('\n').trim();
}
