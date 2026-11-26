import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { FormProvider, useFieldArray, useForm } from 'react-hook-form';
import { ApiError, getErrorMessage } from '@/services/quizApi';
import { CreateQuizPayload } from '@/services/types';
import { FieldError } from './FieldError';
import { QuestionEditor } from './QuestionEditor';
import {
  MAX_QUESTIONS,
  QuizFormValues,
  createEmptyQuestion,
  quizFormSchema,
  toCreateQuizPayload,
} from './quizFormSchema';

interface QuizFormProps {
  onSubmit: (payload: CreateQuizPayload) => Promise<void>;
}

export function QuizForm({ onSubmit }: QuizFormProps) {
  const form = useForm<QuizFormValues>({
    resolver: zodResolver(quizFormSchema),
    defaultValues: { title: '', questions: [createEmptyQuestion()] },
  });
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  // Dynamic list of questions: add / remove
  const { fields, append, remove } = useFieldArray({ control, name: 'questions' });

  const [serverError, setServerError] = useState<ApiError | null>(null);

  // handleSubmit runs this only when the Zod validation passed
  async function submit(values: QuizFormValues) {
    setServerError(null);
    try {
      await onSubmit(toCreateQuizPayload(values));
    } catch (error) {
      setServerError(error instanceof ApiError ? error : new ApiError(getErrorMessage(error), 0));
    }
  }

  const questionsError = errors.questions?.root?.message ?? errors.questions?.message;

  return (
    // FormProvider lets child components use useFormContext() instead of passing many props
    <FormProvider {...form}>
      <form onSubmit={handleSubmit(submit)} noValidate className="space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <label htmlFor="title" className="mb-1 block text-sm font-medium text-slate-700">
            Quiz title
          </label>
          <input
            id="title"
            type="text"
            {...register('title')}
            placeholder="e.g. JavaScript Basics"
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
          <FieldError message={errors.title?.message} />
        </div>

        <ol className="space-y-4">
          {fields.map((field, index) => (
            <QuestionEditor
              key={field.id}
              index={index}
              canRemove={fields.length > 1}
              onRemove={() => remove(index)}
            />
          ))}
        </ol>

        <FieldError message={questionsError} />

        <button
          type="button"
          onClick={() => append(createEmptyQuestion())}
          disabled={fields.length >= MAX_QUESTIONS}
          className="w-full rounded-xl border-2 border-dashed border-slate-300 py-3 text-sm font-medium text-slate-600 hover:border-indigo-400 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          + Add question
        </button>

        {serverError && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            <p className="font-medium">{serverError.message}</p>
            {serverError.details.length > 0 && (
              <ul className="mt-1 list-inside list-disc">
                {serverError.details.map((detail, i) => (
                  <li key={i}>{detail}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 sm:w-auto sm:px-8"
        >
          {isSubmitting ? 'Saving...' : 'Create quiz'}
        </button>
      </form>
    </FormProvider>
  );
}
