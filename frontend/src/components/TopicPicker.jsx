import { useEffect, useState } from "react";

export default function TopicPicker({
  topics,
  selected,
  onChange,
  additionalSelectedCount = 0,
  maxSelected = 12,
  legend = "Topics (choose one or more)",
}) {
  const [showLimitWarning, setShowLimitWarning] = useState(false);

  useEffect(() => {
    if (!showLimitWarning) return;

    const timeout = setTimeout(() => setShowLimitWarning(false), 2500);
    return () => clearTimeout(timeout);
  }, [showLimitWarning]);

  const toggle = (topic) => {
    if (selected.includes(topic)) {
      onChange(selected.filter((item) => item !== topic));
      return;
    }

    if (selected.length + additionalSelectedCount >= maxSelected) {
      setShowLimitWarning(true);
      return;
    }

    onChange([...selected, topic]);
  };

  return (
    <fieldset>
      <legend>{legend}</legend>

      {showLimitWarning && (
        <div className="topic-limit-warning" role="alert">
          <strong>Topic limit reached</strong>
          <span>
            You can select a maximum of {maxSelected} topics per interview.
            Unselect a topic to choose another.
          </span>
        </div>
      )}

      {topics.map((topic) => {
        const checked = selected.includes(topic);

        return (
          <label key={topic}>
            <input
              type="checkbox"
              checked={checked}
              onChange={() => toggle(topic)}
            />
            {topic}
          </label>
        );
      })}
    </fieldset>
  );
}
