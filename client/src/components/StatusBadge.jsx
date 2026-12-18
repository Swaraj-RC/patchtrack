export default function StatusBadge({ value }) {
  const slug = String(value || "").toLowerCase().replaceAll(" ", "-");
  return <span className={`badge badge-${slug}`}>{value || "Unknown"}</span>;
}
