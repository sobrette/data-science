import { widgetById } from './registry';

export function WidgetEmbed({ name }: { name: string }) {
  const w = widgetById(name);
  if (!w) return <div className="my-4 rounded border border-rose-300 p-3 text-sm text-rose-600">Unknown widget: {name}</div>;
  const C = w.component;
  return <C />;
}
