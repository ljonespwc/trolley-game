const invisibleOrControl = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g;

export function normalizeVisibleText(value: string, maximum: number): string {
  return value.normalize("NFKC").replace(invisibleOrControl, "").replace(/\s+/g, " ").trim().slice(0, maximum);
}
