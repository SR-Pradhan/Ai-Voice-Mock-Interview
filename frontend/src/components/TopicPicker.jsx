// Checkboxes for choosing several topics
export default function TopicPicker({ topics, selected, onChange }) {
  // Add the topic if it's unticked, remove it if it's ticked
  const toggle = (topic) =>
    onChange(
      selected.includes(topic)
        ? selected.filter((t) => t !== topic)
        : [...selected, topic]
    );

  return (
    <fieldset>
      <legend>Topics (choose one or more)</legend>
      {topics.map((topic) => (
        <label key={topic}>
          <input
            type="checkbox"
            checked={selected.includes(topic)}
            onChange={() => toggle(topic)}
          />
          {topic}
        </label>
      ))}
    </fieldset>
  );
}