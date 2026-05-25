const MOODS = [
  { v: 1, e: "😞", label: "Awful" },
  { v: 2, e: "🙁", label: "Bad" },
  { v: 3, e: "😐", label: "Okay" },
  { v: 4, e: "🙂", label: "Good" },
  { v: 5, e: "😄", label: "Great" },
];

export default function MoodPicker({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (v: number) => void;
}) {
  return (
    <div className="mood">
      {MOODS.map((m) => (
        <button
          key={m.v}
          type="button"
          className={value === m.v ? "selected" : ""}
          onClick={() => onChange(m.v)}
          aria-label={m.label}
        >
          {m.e}
        </button>
      ))}
    </div>
  );
}
