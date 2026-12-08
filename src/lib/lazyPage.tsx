import { use, type ComponentType } from "react";

export interface LazyPage<P extends object> {
  (props: P): React.ReactNode;
  preload: () => Promise<void>;
  isLoaded: () => boolean;
}

/**
 * Like React.lazy, but preloadable and synchronous once loaded. The prerenderer
 * and the client entry await `preload()` for the current route before rendering,
 * so hydration never suspends and never mismatches.
 */
export function lazyPage<P extends object>(loader: () => Promise<{ default: ComponentType<P> }>): LazyPage<P> {
  let Comp: ComponentType<P> | null = null;
  let promise: Promise<void> | null = null;
  const preload = () =>
    (promise ??= loader().then((m) => {
      Comp = m.default;
    }));
  function Lazy(props: P) {
    if (!Comp) use(preload());
    const C = Comp!;
    return <C {...props} />;
  }
  Lazy.preload = preload;
  Lazy.isLoaded = () => Comp !== null;
  return Lazy;
}
