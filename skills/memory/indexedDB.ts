import { config } from "./config.ts";
import type { Store } from "./types.ts";
import type { Attempt } from "../../core/types.ts";

export function createStore(factory: IDBFactory): Store {
  const { database, store, version } = config;
  function transact<T>(
    mode: IDBTransactionMode,
    action: (table: IDBObjectStore) => () => T,
  ) {
    return new Promise<T>((resolve, reject) => {
      const request = factory.open(database, version);
      request.onupgradeneeded = () => {
        const table = request.result.createObjectStore(store, {
          keyPath: "id",
        });
        table.createIndex("studyId", "studyId");
      };
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(Error("请关闭其他复习页面后重试"));
      request.onsuccess = () => {
        const db = request.result;
        try {
          const tx = db.transaction(store, mode);
          const result = action(tx.objectStore(store));
          tx.oncomplete = () => resolve(result());
          tx.onabort = () => reject(tx.error);
        } catch (e) {
          reject(e);
        } finally {
          db.close();
        }
      };
    });
  }
  return {
    list: () =>
      transact("readonly", (table) => {
        const get = table.getAll();
        return () => get.result as Attempt[];
      }),
    save: (a) =>
      transact("readwrite", (table) => {
        table.put(a);
        return () => undefined;
      }),
    remove: (id) =>
      transact("readwrite", (table) => {
        const cursor = table.index("studyId").openCursor(id);
        cursor.onsuccess = () => {
          const row = cursor.result;
          if (row) {
            row.delete();
            row.continue();
          }
        };
        return () => undefined;
      }),
  };
}
