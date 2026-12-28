const CALENDLY_URL = 'https://calendly.com/jaysonknight';
const ASSETS = 'https://assets.calendly.com/assets/external';

type Calendly = {
  initPopupWidget?: (options: { url: string }) => void;
  initInlineWidget?: (options: { url: string; parentElement: HTMLElement }) => void;
};

export const getCalendly = (): Calendly | undefined => (window as Window & { Calendly?: Calendly }).Calendly;

let loading: Promise<void> | undefined;

/** Adds Calendly's script and stylesheet on first use, so visitors who never book don't load them. */
export function loadCalendly(): Promise<void> {
  if (getCalendly()) return Promise.resolve();
  loading ??= new Promise((resolve, reject) => {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = `${ASSETS}/widget.css`;
    const script = document.createElement('script');
    script.src = `${ASSETS}/widget.js`;
    script.onload = () => resolve();
    script.onerror = () => {
      loading = undefined;
      css.remove();
      script.remove();
      reject(new Error('Calendly failed to load'));
    };
    document.head.append(css, script);
  });
  return loading;
}

export function openCalendlyPopup(e: MouseEvent): void {
  e.preventDefault();
  const fallback = () => {
    window.location.href = CALENDLY_URL;
  };
  loadCalendly().then(() => {
    const calendly = getCalendly();
    if (calendly?.initPopupWidget) calendly.initPopupWidget({ url: CALENDLY_URL });
    else fallback();
  }, fallback);
}
