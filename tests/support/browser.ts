// A DOM for screen tests. Register before importing anything that renders, and
// unregister afterwards so other test files keep Bun's own globals. Only
// tests/screens.test.ts may use it: React keeps references to the first window
// it loads in, so a second DOM in the same run would never render.
import { GlobalRegistrator } from '@happy-dom/global-registrator';

export function openBrowser() {
  GlobalRegistrator.register({ url: 'http://localhost:5173/' });
  // Scenes never become visible, so no test starts a WebGL renderer.
  globalThis.IntersectionObserver = class { observe() {} disconnect() {} } as unknown as typeof IntersectionObserver;
  window.confirm = () => true;
}

/** Lets React finish work it scheduled during the last unmount, then removes the DOM. */
export async function closeBrowser() {
  await new Promise(resolve => setTimeout(resolve, 20));
  await GlobalRegistrator.unregister();
}

export function visit(path: string) {
  (window as unknown as { happyDOM: { setURL(url: string): void } }).happyDOM.setURL('http://localhost:5173' + path);
}

export async function waitFor<T>(check: () => T | null | undefined | false, what: string, timeout = 3000): Promise<T> {
  const deadline = Date.now() + timeout;
  for (;;) {
    const value = check();
    if (value) return value;
    if (Date.now() > deadline) {
      throw new Error('Timed out waiting for ' + what + '. Page text: ' + document.body.textContent?.slice(0, 400));
    }
    await new Promise(resolve => setTimeout(resolve, 5));
  }
}

export const see = (text: string) => waitFor(() => document.body.textContent?.includes(text), 'text "' + text + '"');

/** An enabled button or summary, by exact text or accessible name, else by partial text. */
function control(label: string) {
  const all = [...document.querySelectorAll<HTMLButtonElement>('button, summary')].filter(item => !item.disabled);
  return all.find(item => item.textContent?.trim() === label || item.getAttribute('aria-label') === label)
    ?? all.find(item => item.textContent?.includes(label));
}

export async function click(label: string) {
  (await waitFor(() => control(label), 'button "' + label + '"')).click();
}

export async function type(selector: string, value: string) {
  const field = await waitFor(() => document.querySelector<HTMLInputElement>(selector), 'field ' + selector);
  // React tracks the value property, so set it through the native setter.
  Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!.call(field, value);
  field.dispatchEvent(new window.Event('input', { bubbles: true }) as unknown as Event);
}
