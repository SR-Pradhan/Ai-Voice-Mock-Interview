// Home: how you're scored on the left, the real setup form on the right
import Setup from "./Setup.jsx";

const CRITERIA = [
  ["Accuracy", "Is it technically correct?"],
  ["Depth", "Do you explain why, not only what?"],
  ["Clarity", "Can a listener follow it?"],
  ["Relevance", "Does it answer the question asked?"],
  ["Communication", "Is it structured and concise?"],
];

export default function Home() {
  return (
    <div className="home">
      <section className="intro">
        <h2>Say your answer. See where it falls short.</h2>
        <p>Every spoken answer is scored from 1 to 5 on five things:</p>
        <dl>
          {CRITERIA.map(([name, meaning]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{meaning}</dd>
            </div>
          ))}
        </dl>
      </section>
      <Setup />
    </div>
  );
}