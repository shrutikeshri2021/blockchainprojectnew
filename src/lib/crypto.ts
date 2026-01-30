/**
 * Generates a SHA-256 hash for a given file.
 * @param file The file to hash.
 * @returns A promise that resolves to the hex-encoded SHA-256 hash string, prefixed with '0x'.
 */
export async function generateSha256(file: File): Promise<string> {
  // 1. Read the file as an ArrayBuffer
  const fileBuffer = await file.arrayBuffer();

  // 2. Use the Web Crypto API to generate the hash
  const hashBuffer = await crypto.subtle.digest("SHA-256", fileBuffer);

  // 3. Convert the ArrayBuffer to a hex string
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  // 4. Return in a format similar to Solidity's bytes32
  return `0x${hashHex}`;
}
