import React, { useMemo } from 'react';
import {
  Activity, AlertCircle, Bone, Brain, Check, CheckCheck, Droplets, Flower2, Heart,
  Moon, Shield, Thermometer, User, Zap, TriangleAlert,
} from 'lucide-react';
import type { Language } from '@/lib/translations';
import type { FormData, FormErrors } from '@/lib/form-utils';
import {
  QField, QSection, allClearPatch, fieldIndex, hasAnswer, isRequired, isVisible, progress,
} from '@/lib/quick-questionnaire';
import { cn } from '@/lib/utils';

const icons: Record<string, React.FC<{ className?: string }>> = {
  user: User, brain: Brain, zap: Zap, shield: Shield, activity: Activity, droplets: Droplets,
  flower: Flower2, thermometer: Thermometer, bone: Bone, alert: TriangleAlert, moon: Moon, heart: Heart,
};

const ui = {
  allFine: { ru: 'Всё в порядке', en: 'All fine', de: 'Alles in Ordnung' },
  allFineHint: {
    ru: 'Отметит «Нет» во всех вопросах раздела, где вы ещё ничего не выбрали',
    en: 'Marks "No" for every unanswered question in this section',
    de: 'Markiert „Nein" bei allen unbeantworteten Fragen dieses Abschnitts',
  },
  progress: { ru: 'Заполнено', en: 'Completed', de: 'Ausgefüllt' },
  multi: { ru: 'можно выбрать несколько', en: 'select all that apply', de: 'Mehrfachauswahl möglich' },
  optional: { ru: 'необязательно', en: 'optional', de: 'optional' },
  intro: {
    ru: 'Просто нажимайте на подходящие варианты. Уточняющие вопросы появятся только там, где это нужно. Если в разделе всё хорошо — нажмите «Всё в порядке».',
    en: 'Just tap the options that fit. Follow-up questions appear only where needed. If everything in a section is fine, tap "All fine".',
    de: 'Tippen Sie einfach auf die passenden Antworten. Rückfragen erscheinen nur, wenn nötig. Ist in einem Abschnitt alles gut, tippen Sie auf „Alles in Ordnung".',
  },
};

interface Props {
  schema: QSection[];
  data: FormData;
  errors: FormErrors;
  language: Language;
  onChange: (id: string, value: string | string[]) => void;
  onBulkChange: (patch: FormData) => void;
}

const Chip: React.FC<{
  selected: boolean; multi?: boolean; onClick: () => void; children: React.ReactNode;
}> = ({ selected, multi, onClick, children }) => (
  <button
    type="button"
    role={multi ? 'checkbox' : 'radio'}
    aria-checked={selected}
    onClick={onClick}
    className={cn(
      'inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[15px] leading-tight min-h-[44px]',
      'transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-1',
      selected
        ? 'bg-primary-600 border-primary-600 text-white shadow-sm'
        : 'bg-white border-medical-300 text-medical-800 hover:border-primary-400 hover:bg-primary-50',
    )}
  >
    {multi && (
      <span className={cn(
        'flex h-4 w-4 items-center justify-center rounded border',
        selected ? 'border-white bg-white/20' : 'border-medical-400',
      )}>
        {selected && <Check className="h-3 w-3" strokeWidth={3} />}
      </span>
    )}
    {children}
  </button>
);

const FieldView: React.FC<{
  field: QField; value: FormData[string] | undefined; error?: string; language: Language;
  onChange: (v: string | string[]) => void;
}> = ({ field, value, error, language, onChange }) => {
  const lang = language;
  const child = !!field.showIf;
  const label = (
    <div className="mb-2 flex flex-wrap items-baseline gap-x-2">
      <span className={cn('font-medium text-medical-900', child ? 'text-[15px]' : 'text-base')}>
        {field.label[lang]}
      </span>
      {field.kind === 'multi' && <span className="text-xs text-medical-500">· {ui.multi[lang]}</span>}
      {!isRequired(field) && (field.kind === 'text' || field.kind === 'textarea') && (
        <span className="text-xs text-medical-500">· {ui.optional[lang]}</span>
      )}
      {field.hint && <span className="w-full text-sm text-medical-500">{field.hint[lang]}</span>}
    </div>
  );

  if (field.kind === 'single' && field.compact) {
    const opts = field.options!;
    return (
      <div data-question-id={field.id} data-error={error ? 'true' : undefined} className={cn('animate-fade-in', !field.hint && '!mt-3')}>
        {field.hint && <p className="mb-1.5 text-sm text-medical-500">{field.hint[lang]}</p>}
        <div className="flex items-center gap-2">
          <span className="w-[4.75rem] shrink-0 text-[15px] font-medium leading-tight text-medical-900 sm:w-28 sm:text-base">
            {field.label[lang]}
          </span>
          <div
            role="radiogroup"
            aria-label={field.label[lang]}
            className={cn('grid flex-1 gap-1 rounded-xl p-1', error ? 'bg-destructive/10 ring-1 ring-destructive/40' : 'bg-medical-100')}
            style={{ gridTemplateColumns: `repeat(${opts.length}, minmax(0, 1fr))` }}
          >
            {opts.map((o) => {
              const on = value === o.value;
              return (
                <button
                  key={o.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={o.label[lang]}
                  title={o.label[lang]}
                  onClick={() => onChange(o.value)}
                  className={cn(
                    'min-h-[40px] rounded-lg px-0.5 text-[13px] font-semibold transition-colors sm:text-sm',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500',
                    on ? 'bg-primary-600 text-white shadow-sm' : 'text-medical-700 hover:bg-white',
                  )}
                >
                  {(o.short ?? o.label)[lang]}
                </button>
              );
            })}
          </div>
        </div>
        {error && <p className="error-message"><AlertCircle className="h-4 w-4" />{error}</p>}
      </div>
    );
  }

  let control: React.ReactNode = null;
  if (field.kind === 'single') {
    control = (
      <div role="radiogroup" className="flex flex-wrap gap-2">
        {field.options!.map((o) => (
          <Chip key={o.value} selected={value === o.value} onClick={() => onChange(o.value)}>
            {o.label[lang]}
          </Chip>
        ))}
      </div>
    );
  } else if (field.kind === 'multi') {
    const current = Array.isArray(value) ? value : [];
    const toggle = (val: string, none?: boolean) => {
      if (current.includes(val)) return onChange(current.filter((x) => x !== val));
      if (none) return onChange([val]);
      const noneValues = field.options!.filter((o) => o.none).map((o) => o.value);
      onChange([...current.filter((x) => !noneValues.includes(x)), val]);
    };
    control = (
      <div className="flex flex-wrap gap-2">
        {field.options!.map((o) => (
          <Chip key={o.value} multi selected={current.includes(o.value)} onClick={() => toggle(o.value, o.none)}>
            {o.label[lang]}
          </Chip>
        ))}
      </div>
    );
  } else if (field.kind === 'textarea') {
    control = (
      <textarea
        rows={4}
        value={(value as string) ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder?.[lang]}
        className={cn('input-field resize-y', error && 'input-error')}
      />
    );
  } else {
    control = (
      <input
        type="text"
        value={(value as string) ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder?.[lang]}
        className={cn('input-field', error && 'input-error')}
      />
    );
  }

  return (
    <div
      data-question-id={field.id}
      data-error={error ? 'true' : undefined}
      className={cn(
        'animate-fade-in',
        child && 'ml-2 border-l-2 border-primary-200 pl-4 sm:ml-4',
      )}
    >
      {label}
      {control}
      {error && (
        <p className="error-message"><AlertCircle className="h-4 w-4" />{error}</p>
      )}
    </div>
  );
};

const NumberRow: React.FC<{
  fields: QField[]; data: FormData; errors: FormErrors; language: Language;
  onChange: (id: string, v: string) => void;
}> = ({ fields, data, errors, language, onChange }) => (
  <div>
  <div className="grid grid-cols-3 gap-3">
    {fields.map((f) => (
      <div key={f.id} data-question-id={f.id} data-error={errors[f.id] ? 'true' : undefined}>
        <label htmlFor={`q-${f.id}`} className="mb-2 block text-base font-medium text-medical-900">
          {f.label[language]}
        </label>
        <div className="relative">
          <input
            id={`q-${f.id}`}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={(data[f.id] as string) ?? ''}
            onChange={(e) => onChange(f.id, e.target.value.replace(/[^\d.,]/g, '').slice(0, 5))}
            className={cn('input-field pr-10 text-lg', errors[f.id] && 'input-error')}
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-medical-500">
            {f.unit?.[language]}
          </span>
        </div>
        {errors[f.id] && <p className="error-message text-xs"><AlertCircle className="h-3.5 w-3.5 shrink-0" />{errors[f.id]}</p>}
      </div>
    ))}
  </div>
  {fields.filter((f) => f.hint).map((f) => (
    <p key={f.id} className="mt-2 text-sm text-medical-500">{f.label[language]}: {f.hint![language]}</p>
  ))}
  </div>
);

export const QuickQuestionnaire: React.FC<Props> = ({ schema, data, errors, language, onChange, onBulkChange }) => {
  const byId = useMemo(() => fieldIndex(schema), [schema]);
  const { done, total } = progress(schema, data);
  const pct = total ? Math.round((done / total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="sticky top-[85px] z-20 -mx-4 bg-medical-50/95 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-medical-50/80">
        <div className="mb-1.5 flex items-center justify-between text-sm text-medical-700">
          <span>{ui.progress[language]}</span>
          <span className="font-medium tabular-nums">{done} / {total}</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-medical-200" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-primary-600 transition-all duration-300" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <p className="rounded-lg border border-primary-200 bg-primary-50 px-4 py-3 text-[15px] text-medical-800">
        {ui.intro[language]}
      </p>

      {schema.map((section) => {
        const Icon = icons[section.icon] ?? Heart;
        const visible = section.fields.filter((f) => isVisible(f, data, byId));
        const patch = allClearPatch(section, data);
        const canClear = Object.keys(patch).length > 0;
        const hadNoneOption = section.fields.some((f) => !f.showIf && f.options?.some((o) => o.none));
        const sectionDone = visible.filter(isRequired).every((f) => hasAnswer(data[f.id]));
        const numbers = visible.filter((f) => f.kind === 'number');
        const rest = visible.filter((f) => f.kind !== 'number');

        return (
          <section key={section.id} className="card-wellness !p-5 md:!p-7">
            <div className="mb-5 grid grid-cols-[auto_1fr_auto] items-center gap-x-2.5 gap-y-2.5 sm:gap-x-3">
              <span className={cn(
                'col-start-1 row-start-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                sectionDone ? 'bg-primary-600 text-white' : 'bg-primary-50 text-primary-600',
              )}>
                {sectionDone ? <Check className="h-5 w-5" strokeWidth={2.5} /> : <Icon className="h-5 w-5" />}
              </span>
              <h2 className={cn(
                'min-w-0 text-[17px] font-semibold leading-snug text-medical-900 sm:text-lg md:text-xl',
                hadNoneOption ? 'col-span-3 row-start-2 sm:col-span-1 sm:col-start-2 sm:row-start-1' : 'col-span-2 col-start-2 row-start-1',
              )}>
                {section.title[language]}
              </h2>
              {hadNoneOption && (
                <button
                  type="button"
                  disabled={!canClear}
                  title={ui.allFineHint[language]}
                  onClick={() => onBulkChange(patch)}
                  className="col-start-3 row-start-1 inline-flex min-h-[40px] items-center gap-1.5 justify-self-end whitespace-nowrap rounded-full border border-primary-300 bg-primary-50 px-3.5 py-1.5 text-sm font-medium text-primary-700 transition-colors hover:bg-primary-100 disabled:cursor-default disabled:opacity-40 sm:px-4"
                >
                  <CheckCheck className="h-4 w-4" />
                  {ui.allFine[language]}
                </button>
              )}
            </div>

            <div className="space-y-6">
              {rest.length > 0 && rest[0].id === 'name' && (
                <FieldView field={rest[0]} value={data.name} error={errors.name} language={language} onChange={(v) => onChange('name', v)} />
              )}
              {numbers.length > 0 && (
                <NumberRow fields={numbers} data={data} errors={errors} language={language} onChange={onChange} />
              )}
              {rest.filter((f, i) => !(i === 0 && f.id === 'name')).map((f) => (
                <FieldView
                  key={f.id}
                  field={f}
                  value={data[f.id]}
                  error={errors[f.id]}
                  language={language}
                  onChange={(v) => onChange(f.id, v)}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
};
