import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import { FieldError } from './FieldError';
import {
  MAX_OPTIONS,
  QuizFormValues,
  createEmptyOption,
  getOptionsListError,
} from './quizFormSchema';

// List of answer options for a CHECKBOX question. Each option has a text and a "correct" checkbox.
export function CheckboxOptionsEditor({ questionIndex }: { questionIndex: number }) {
  const {
    control,
    register,
    formState: { errors, isSubmitted },
  } = useFormContext<QuizFormValues>();

  // Second (nested) dynamic list: options inside one question
  const { fields, append, remove } = useFieldArray({
    control,
    name: `questions.${questionIndex}.options`,
  });

  const optionErrors = errors.questions?.[questionIndex]?.options;

  // Error for the whole list, e.g. "Mark at least one option as correct".
  // It is calculated from the current values, so it updates live while the user edits
  // (shown only after the first submit, like the other errors).
  const options = useWatch({ control, name: `questions.${questionIndex}.options` });
  const listError = isSubmitted ? getOptionsListError(options ?? []) : undefined;

  return (
    <div>
      <p className="mb-2 text-sm font-medium text-slate-700">
        Options <span className="font-normal text-slate-500">(tick all correct answers)</span>
      </p>

      <ul className="space-y-2">
        {/* key = field.id (not index), so React does not mix up inputs after removing one */}
        {fields.map((field, optionIndex) => (
          <li key={field.id}>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                {...register(`questions.${questionIndex}.options.${optionIndex}.isCorrect`)}
                aria-label={`Option ${optionIndex + 1} is correct`}
                className="h-5 w-5 shrink-0 accent-green-600"
              />
              <input
                type="text"
                {...register(`questions.${questionIndex}.options.${optionIndex}.text`)}
                placeholder={`Option ${optionIndex + 1}`}
                className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => remove(optionIndex)}
                disabled={fields.length <= 2}
                aria-label={`Remove option ${optionIndex + 1}`}
                title={fields.length <= 2 ? 'At least 2 options are required' : 'Remove option'}
                className="rounded-lg px-2 py-1 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
              >
                ✕
              </button>
            </div>
            <FieldError message={optionErrors?.[optionIndex]?.text?.message} />
          </li>
        ))}
      </ul>

      <FieldError message={listError} />

      <button
        type="button"
        onClick={() => append(createEmptyOption())}
        disabled={fields.length >= MAX_OPTIONS}
        className="mt-2 text-sm font-medium text-indigo-600 hover:underline disabled:cursor-not-allowed disabled:text-slate-400 disabled:no-underline"
      >
        + Add option
      </button>
    </div>
  );
}
