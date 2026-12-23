// Shows what the app is doing: Ready, Speaking, Listening or Processing
export default function StatusBadge({ status }) {
  return (
    <span className={`badge ${status.toLowerCase()}`} role="status">
      {status}
    </span>
  );
}