import { useCallback, useEffect } from "react";

const forms = new Set<string>();

export function hasUnsaved(name?: string) {
  return name ? forms.has(name) : forms.size > 0;
}

export function clearUnsaved() {
  forms.clear();
}

export function useUnsaved(name: string) {
  const mark = useCallback(
    (unsaved: boolean) => {
      if (unsaved) forms.add(name);
      else forms.delete(name);
    },
    [name],
  );

  useEffect(() => () => mark(false), [mark]);

  return mark;
}