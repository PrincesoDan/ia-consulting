"use client";

import { getDimensions } from "@/lib/dsamm/library";
import type { Answer, Answers, Question, Stage } from "@/lib/dsamm/types";

interface QuestionListProps {
  stage: Stage;
  questions: Question[];
  answers: Answers;
  onAnswer: (questionId: string, answer: Answer) => void;
  showHelp?: boolean;
}

function QuestionCard({
  question,
  value,
  onAnswer,
  showHelp,
}: {
  question: Question;
  value: Answer | undefined;
  onAnswer: (answer: Answer) => void;
  showHelp: boolean;
}) {
  const name = `q-${question.id}`;
  const optionClass = (selected: boolean): string =>
    `flex cursor-pointer items-start gap-2 rounded-lg border px-3 py-2 text-sm transition ${
      selected ? "border-brand bg-brand/10" : "border-border hover:border-brand/50"
    }`;

  return (
    <fieldset className="rounded-xl border border-border bg-surface p-4">
      <legend className="sr-only">{question.text}</legend>
      <p className="font-medium">{question.text}</p>
      {showHelp && question.help && <p className="mt-1 text-xs text-muted">{question.help}</p>}
      <div className="mt-3 grid gap-2">
        {question.options.map((option) => (
          <label key={option.level} className={optionClass(value === option.level)}>
            <input
              type="radio"
              name={name}
              className="mt-1"
              checked={value === option.level}
              onChange={() => onAnswer(option.level)}
            />
            <span>
              <span className="mr-2 font-mono text-xs text-muted">L{option.level}</span>
              {option.label}
            </span>
          </label>
        ))}
        <label className={optionClass(value === null)}>
          <input type="radio" name={name} className="mt-1" checked={value === null} onChange={() => onAnswer(null)} />
          <span className="text-muted">Don&apos;t know</span>
        </label>
      </div>
    </fieldset>
  );
}

/** Questions grouped by dimension, with per-dimension progress. */
export function QuestionList({ stage, questions, answers, onAnswer, showHelp = true }: QuestionListProps) {
  return (
    <div className="space-y-8">
      {getDimensions(stage).map((dimension) => {
        const dimQuestions = questions.filter((q) => q.dimensionId === dimension.id);
        if (dimQuestions.length === 0) return null;
        const done = dimQuestions.filter((q) => q.id in answers).length;
        return (
          <section key={dimension.id}>
            <header className="mb-3 flex items-baseline justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold">{dimension.name}</h3>
                <p className="text-xs text-muted">{dimension.description}</p>
              </div>
              <span className="shrink-0 text-xs text-muted">
                {done}/{dimQuestions.length}
              </span>
            </header>
            <div className="space-y-3">
              {dimQuestions.map((question) => (
                <QuestionCard
                  key={question.id}
                  question={question}
                  value={answers[question.id]}
                  onAnswer={(answer: Answer) => onAnswer(question.id, answer)}
                  showHelp={showHelp}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
