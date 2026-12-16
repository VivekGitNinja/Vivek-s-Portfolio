import { createHash } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { rename, stat } from "node:fs/promises";
import { pipeline } from "node:stream/promises";
const url =
  "https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/qwen2.5-1.5b-instruct-q4_k_m.gguf";
const file = "qwen.gguf",
  temp = file + ".part";
const size = async (f) => (await stat(f).catch(() => ({ size: 0 }))).size;
if (await size(file))
  throw Error("qwen.gguf already exists. Start the server to verify it.");
for (
  let attempt = 0;
  attempt < 5 && (await size(temp)) < 1117320736;
  attempt++
) {
  const start = await size(temp);
  try {
    console.log(
      "Downloading Qwen2.5 1.5B Instruct (1.12 GB) from byte " + start,
    );
    const response = await fetch(url, {
      headers: { Range: "bytes=" + start + "-" },
    });
    if (!response.ok || (start && response.status !== 206))
      throw Error("Cannot resume. HTTP " + response.status);
    await pipeline(response.body, createWriteStream(temp, { flags: "a" }));
  } catch (e) {
    console.warn(e.message);
  }
}
const hash = createHash("sha256");
for await (const chunk of createReadStream(temp)) hash.update(chunk);
if (
  hash.digest("hex") !==
  "6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e"
)
  throw Error("Incomplete or unverified download. Run again to resume.");
await rename(temp, file);
console.log("Model verified.");
