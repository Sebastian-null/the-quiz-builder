import { useFormContext, useWatch } from 'react-hook-form';
import { CheckboxOptionsEditor } from './CheckboxOptionsEditor';
import { FieldError } from './FieldError';
import { QuizFormValues } from './quizFormSchema';

interface QuestionEditorProps {
  index: number;
  canRemove: boolean;
  onRemove: () => void;
}

// One question card in the create form
export function QuestionEditor({ index, canRemove, onRemove }: QuestionEditorProps) {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<QuizFormValues>();

  // Re-render this card when its type changes, to show the right answer fields
  const type = useWatch({ control, name: `questions.${index}.type` });
  const questionErrors = errors.questions?.[index];

  return (
    <li className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="font-semibold">Question {index + 1}</h3>
        <button
          type="button"
          onClick={onRemove}
          disabled={!canRemove}
          title={canRemove ? 'Remove question' : 'A quiz needs at least one question'}
          className="text-sm font-medium text-red-600 hover:underline disabled:cursor-not-allowed disabled:text-slate-300 disabled:no-underline"
        >
          Remove
        </button>
      </div>

      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
          <div>
            <label
              htmlFor={`question-${index}-text`}
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Question
            </label>
            <input
              id={`question-${index}-text`}
              type="text"
              {...register(`questions.${index}.text`)}
              placeholder="e.g. Is the Earth round?"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <FieldError message={questionErrors?.text?.message} />
          </div>

          <div>
            <label
              htmlFor={`question-${index}-type`}
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Type
            </label>
            <select
              id={`question-${index}-type`}
              {...register(`questions.${index}.type`)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="BOOLEAN">True / False</option>
              <option value="INPUT">Short answer</option>
              <option value="CHECKBOX">Multiple choice</option>
            </select>
          </div>
        </div>

        {type === 'BOOLEAN' && (
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-slate-700">Correct answer</legend>
            <div className="flex gap-6">
              {['true', 'false'].map((value) => (
                <label key={value} className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    value={value}
                    {...register(`questions.${index}.booleanAnswer`)}
                    className="h-4 w-4 accent-indigo-600"
                  />
                  {value === 'true' ? 'True' : 'False'}
                </label>
              ))}
            </div>
            <FieldError message={questionErrors?.booleanAnswer?.message} />
          </fieldset>
        )}

        {type === 'INPUT' && (
          <div>
            <label
              htmlFor={`question-${index}-answer`}
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Correct answer
            </label>
            <input
              id={`question-${index}-answer`}
              type="text"
              {...register(`questions.${index}.textAnswer`)}
              placeholder="Short text answer"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <FieldError message={questionErrors?.textAnswer?.message} />
          </div>
        )}

        {type === 'CHECKBOX' && <CheckboxOptionsEditor questionIndex={index} />}
      </div>
    </li>
  );
}
