"use client";

import { ErrorText } from "@/components/FormCard";
import type { Question } from "@/lib/applications";
import { useApply } from "./ApplyProvider";

function QuestionField({ question }: { question: Question }) {
  const { answers, answer } = useApply();
  const chosen = answers[question.id] ?? [];
  const multiple = question.type === "multiple";

  function choose(option: string) {
    if (!multiple) return answer(question.id, [option]);
    answer(
      question.id,
      question.options.filter((item) => (item === option ? !chosen.includes(item) : chosen.includes(item))),
    );
  }

  return (
    <fieldset className="mb-5">
      <legend className="mb-1.5 font-semibold">
        {question.text}
        {multiple && " (choose one or more)"}
      </legend>
      {question.options.map((option) => (
        <label key={option} className="mb-1 flex min-h-11 cursor-pointer items-center gap-3 rounded-md bg-white px-3.5 py-1  hover:bg-yellow-100">
          <input
            type={multiple ? "checkbox" : "radio"}
            name={`question-${question.id}`}
            checked={chosen.includes(option)}
            onChange={() => choose(option)}
            className="size-5 shrink-0 accent-navy"
          />
          {option}
        </label>
      ))}
    </fieldset>
  );
}

export default function QuestionStep() {
  const { job, resumes, picked, error, back, review } = useApply();
  const resume = resumes.find((item) => item.id === picked);
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        review();
      }}
    >
      <h2 className="mb-3 text-[22px] leading-tight font-semibold">
        Prescreen questions
      </h2>
      <p>{job.company.name} asks these before you apply.</p>
      <p className="mb-4 break-words">Applying with {resume?.filename}</p>
      {job.questions.map((question) => (
        <QuestionField key={question.id} question={question} />
      ))}
      <ErrorText>{error}</ErrorText>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
        <button className="min-h-11 rounded-lg bg-navy px-6 font-medium text-white hover:bg-blue-900">Next: review</button>
        <button type="button" onClick={back} className="min-h-11 underline hover:font-medium">
          Back to resume
        </button>
      </div>
    </form>
  );
}