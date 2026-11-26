import { Question, QuestionType } from '@/services/types';

const TYPE_LABELS: Record<QuestionType, string> = {
  BOOLEAN: 'True / False',
  INPUT: 'Short answer',
  CHECKBOX: 'Multiple choice',
};

interface QuestionViewProps {
  question: Question;
  number: number;
}

// Read-only view of one question. Inputs are disabled: we show structure, not solve the quiz.
export function QuestionView({ question, number }: QuestionViewProps) {
  return (
    <li className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <h2 className="min-w-0 font-semibold wrap-anywhere">
          {number}. {question.text}
        </h2>
        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
          {TYPE_LABELS[question.type]}
        </span>
      </div>

      {question.type === 'BOOLEAN' && (
        <div className="space-y-2">
          {[true, false].map((value) => (
            <AnswerRow
              key={String(value)}
              inputType="radio"
              label={value ? 'True' : 'False'}
              isCorrect={question.correctBoolean === value}
            />
          ))}
        </div>
      )}

      {question.type === 'INPUT' && (
        <div className="space-y-2">
          <input
            type="text"
            disabled
            placeholder="Short text answer"
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
          />
          <p className="text-sm text-slate-600 wrap-anywhere">
            Correct answer:{' '}
            <span className="font-medium text-green-700">{question.correctText}</span>
          </p>
        </div>
      )}

      {question.type === 'CHECKBOX' && (
        <div className="space-y-2">
          {question.options.map((option) => (
            <AnswerRow
              key={option.id}
              inputType="checkbox"
              label={option.text}
              isCorrect={option.isCorrect}
            />
          ))}
        </div>
      )}
    </li>
  );
}

interface AnswerRowProps {
  inputType: 'radio' | 'checkbox';
  label: string;
  isCorrect: boolean;
}

function AnswerRow({ inputType, label, isCorrect }: AnswerRowProps) {
  return (
    <div
      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
        isCorrect ? 'border-green-300 bg-green-50' : 'border-slate-200'
      }`}
    >
      <input type={inputType} checked={isCorrect} disabled readOnly className="h-4 w-4" />
      <span className="min-w-0 flex-1 wrap-anywhere">{label}</span>
      {isCorrect && <span className="text-xs font-medium text-green-700">Correct</span>}
    </div>
  );
}
