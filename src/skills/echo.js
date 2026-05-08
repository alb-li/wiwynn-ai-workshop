export function echo(value) {
  if (typeof value !== "string") {
    throw new TypeError("echo expects a string");
  }
  return value;
}
