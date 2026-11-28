import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const dataDirectory = process.env.CHAT_DATA_DIR
  ? resolve(process.env.CHAT_DATA_DIR)
  : join(dirname(fileURLToPath(import.meta.url)), "..", "..", "data");
const databasePath = join(dataDirectory, "chat-store.json");
let writeQueue = Promise.resolve();

function emptyStore() {
  return { users: [], conversations: [], messages: [] };
}

export async function readStore() {
  try {
    const contents = await readFile(databasePath, "utf8");
    const store = JSON.parse(contents);
    if (!Array.isArray(store.users) || !Array.isArray(store.conversations) || !Array.isArray(store.messages)) {
      throw new Error("Chat data file has an invalid structure.");
    }
    return store;
  } catch (error) {
    if (error.code === "ENOENT") return emptyStore();
    throw error;
  }
}

export function updateStore(update) {
  const operation = writeQueue.then(async () => {
    const store = await readStore();
    const result = await update(store);
    await mkdir(dataDirectory, { recursive: true });
    const temporaryPath = `${databasePath}.${process.pid}.tmp`;
    await writeFile(temporaryPath, JSON.stringify(store, null, 2), { encoding: "utf8", mode: 0o600 });
    await rename(temporaryPath, databasePath);
    return result;
  });
  writeQueue = operation.catch(() => {});
  return operation;
}
