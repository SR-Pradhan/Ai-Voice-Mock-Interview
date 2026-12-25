export default function TopicPicker({
  topics,
  selected,
  onChange,
  additionalSelectedCount = 0,
  maxSelected = 12,
  legend = "Topics (choose one or more)",
}) {
  const toggle = (topic) => {
    onChange(
      selected.includes(topic)
        ? selected.filter((item) => item !== topic)
        : selected.length + additionalSelectedCount < maxSelected
          ? [...selected, topic]
          : selected
    );
  };

  return (
    <fieldset>
      <legend>{legend}</legend>
      {topics.map((topic) => {
        const checked = selected.includes(topic);
        const limitReached =
          selected.length + additionalSelectedCount >= maxSelected;

        return (
          <label key={topic}>
            <input
              type="checkbox"
              checked={checked}
              disabled={!checked && limitReached}
              onChange={() => toggle(topic)}
            />
            {topic}
          </label>
        );
      })}
    </fieldset>
  );
}
