"use client";

import { useSyncExternalStore } from "react";

type Updater<T> = T | ((previous: T) => T);

export interface PersistentStore<T> {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => T;
  getServerSnapshot: () => T;
  set: (next: Updater<T>) => void;
  reset: () => void;
}

/**
 * Assessment state lives only in this browser (privacy + zero hosting cost).
 * Storage access can throw (private mode, blocked site data), so every access is guarded.
 */
export function createPersistentStore<T extends object>(key: string, initial: T): PersistentStore<T> {
  let value: T | undefined;
  const listeners = new Set<() => void>();

  const read = (): T => {
    if (value === undefined) {
      try {
        const raw = window.localStorage.getItem(key);
        value = raw ? { ...initial, ...(JSON.parse(raw) as Partial<T>) } : initial;
      } catch {
        value = initial;
      }
    }
    return value;
  };

  const write = (next: T): void => {
    value = next;
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Not persisted; the in-memory state still works for this session.
    }
    listeners.forEach((listener) => listener());
  };

  return {
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot: read,
    getServerSnapshot: () => initial,
    set: (next: Updater<T>) => write(typeof next === "function" ? (next as (previous: T) => T)(read()) : next),
    reset: () => write(initial),
  };
}

export function usePersistentStore<T extends object>(store: PersistentStore<T>): [T, PersistentStore<T>["set"]] {
  const value = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  return [value, store.set];
}

export function downloadFile(filename: string, content: string, type: string = "application/json"): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export async function readJsonFile(file: File): Promise<unknown> {
  return JSON.parse(await file.text());
}
