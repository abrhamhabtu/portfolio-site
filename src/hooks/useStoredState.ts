import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { readJSON, writeJSON } from "../lib/storage";

/**
 * State that persists to localStorage. Renders `initial` on the server and during
 * hydration, then loads the stored value in an effect — no hydration mismatches.
 */
export function useStoredState<T>(key: string, initial: T, validate?: (v: unknown) => v is T): [T, Dispatch<SetStateAction<T>>, boolean] {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);
  const skipWrite = useRef(true);

  useEffect(() => {
    setValue(readJSON<T>(key, initial, validate));
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!loaded) return;
    if (skipWrite.current) {
      skipWrite.current = false;
      return;
    }
    writeJSON(key, value);
  }, [key, value, loaded]);

  return [value, setValue, loaded];
}
