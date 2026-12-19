export default function toTrimmedString(value) {
  return typeof value === 'string' ? value.trim() : '';
}
