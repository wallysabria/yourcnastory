'use client';
import { useRef, useState, type FormEvent } from 'react';
import copy from '@/content/ui/award-calculator.json';
import heroCopy from '@/content/ui/train-and-gain-alt-1-hero.json';
import {
  calculateAwards,
  initialInput,
  type AddonId,
  type EstimateInput,
  type TrainingPath,
  type Timing,
} from '@/lib/award-calculator';
import styles from './award-calculator.module.css';
const money = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
export function AwardCalculator({
  embedded = false,
  id = 'award-calculator',
}: {
  embedded?: boolean;
  id?: string;
}) {
  const fieldId = (suffix: string) => id + '-' + suffix;
  const [step, setStep] = useState(0);
  const [path, setPath] = useState<TrainingPath | ''>('');
  const [input, setInput] = useState<EstimateInput>(initialInput);
  const [error, setError] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const estimate = calculateAwards(input);
  const move = (next: number) => {
    setError(false);
    setStep(next);
    requestAnimationFrame(() => heading.current?.focus());
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step === 0 && path) move(1);
    else if (step === 1) {
      if (estimate) move(2);
      else setError(true);
    }
  };
  const quantity = (
    id: string,
    label: string,
    value: string,
    change: (value: string) => void,
    max?: number,
  ) => (
    <label className={styles.quantity} htmlFor={fieldId(id)}>
      {label}
      <input
        id={fieldId(id)}
        type="number"
        inputMode="numeric"
        min="0"
        step="1"
        max={max}
        required
        value={value}
        onChange={(e) => change(e.target.value)}
      />
    </label>
  );
  return (
    <section
      id={id}
      className={[styles.section, embedded ? styles.embedded : ''].join(' ')}
      aria-labelledby={fieldId('title')}
    >
      <div className={styles.wrap}>
        <p className={styles.eyebrow}>{embedded ? heroCopy.duration : copy.eyebrow}</p>
        <h2 id={fieldId('title')}>{embedded ? heroCopy.widgetTitle : copy.title}</h2>
        {!embedded && <p>{copy.intro}</p>}
        <ol className={styles.steps} aria-label="Calculator progress">
          {copy.steps.map((label, i) => (
            <li key={label} aria-current={step === i ? 'step' : undefined}>
              <span aria-hidden="true">{i + 1}</span>
              {label}
            </li>
          ))}
        </ol>
        <div className={styles.card}>
          <h3 ref={heading} tabIndex={-1}>
            {copy.steps[step]}
          </h3>
          {step < 2 ? (
            <form onSubmit={submit}>
              {step === 0 ? (
                <fieldset>
                  <legend>{copy.pathQuestion}</legend>
                  <div className={styles.paths}>
                    {copy.paths.map((option) => (
                      <label key={option.id} className={styles.choice}>
                        <input
                          type="radio"
                          name={fieldId('training-path')}
                          value={option.id}
                          checked={path === option.id}
                          onChange={() => setPath(option.id as TrainingPath)}
                          required
                        />
                        <span>
                          <strong>{option.label}</strong>
                          <small>{option.detail}</small>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ) : (
                <>
                  {path === 'future' && <p className={styles.notice}>{copy.futureNote}</p>}
                  <label className={styles.timing} htmlFor={fieldId('timing')}>
                    {copy.timingLabel}
                    <select
                      id={fieldId('timing')}
                      value={input.timing}
                      onChange={(e) => setInput({ ...input, timing: e.target.value as Timing })}
                    >
                      {copy.timings.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <fieldset>
                    <legend>{copy.quantityTitle}</legend>
                    <p>{copy.baseNote}</p>
                    <div className={styles.quantities}>
                      {input.timing !== 'planned' &&
                        quantity('award-completed', copy.completedLabel, input.completed, (value) =>
                          setInput({ ...input, completed: value }),
                        )}
                      {input.timing !== 'completed' &&
                        quantity('award-planned', copy.plannedLabel, input.planned, (value) =>
                          setInput({ ...input, planned: value }),
                        )}
                    </div>
                  </fieldset>
                  <fieldset>
                    <legend>{copy.addonsTitle}</legend>
                    <p>{copy.addonsNote}</p>
                    <div className={styles.addons}>
                      {copy.addons.map((addon) => {
                        const id = addon.id as AddonId;
                        return (
                          <div key={id} className={styles.addon}>
                            <label className={styles.check}>
                              <input
                                type="checkbox"
                                checked={!!input.selected[id]}
                                aria-describedby={fieldId('eligibility-' + id)}
                                onChange={(e) =>
                                  setInput({
                                    ...input,
                                    selected: { ...input.selected, [id]: e.target.checked },
                                  })
                                }
                              />
                              <strong>{addon.label}</strong>
                              <span>
                                {money(addon.rate)}
                                {addon.unit !== 'award' ? ' / ' + addon.unit : ''}
                              </span>
                            </label>
                            <p id={fieldId('eligibility-' + id)}>{addon.eligibility}</p>
                            {input.selected[id] &&
                              addon.quantityLabel &&
                              quantity(
                                'award-' + id,
                                addon.quantityLabel,
                                input.quantities[id] ?? '0',
                                (value) =>
                                  setInput({
                                    ...input,
                                    quantities: { ...input.quantities, [id]: value },
                                  }),
                                addon.max,
                              )}
                          </div>
                        );
                      })}
                    </div>
                  </fieldset>
                </>
              )}
              {error && <p role="alert">{copy.validation}</p>}
              <div className={styles.actions}>
                {embedded && step === 0 && (
                  <a
                    href={copy.contactHref}
                    onClick={(event) => {
                      const launcher = document.querySelector<HTMLButtonElement>('.chat-icon');
                      if (launcher) {
                        event.preventDefault();
                        launcher.click();
                      }
                    }}
                  >
                    {heroCopy.help}
                  </a>
                )}
                {step > 0 && (
                  <button type="button" onClick={() => move(step - 1)}>
                    {copy.back}
                  </button>
                )}
                <button className={styles.primary} disabled={step === 0 && !path} type="submit">
                  {step === 0 ? copy.next : copy.calculate}
                  <span aria-hidden="true"> →</span>
                </button>
              </div>
            </form>
          ) : (
            estimate && (
              <>
                <p>{copy.resultTitle}</p>
                <p className={styles.total}>{money(estimate.total)}</p>
                <p>
                  {copy.timingSummary}: {copy.timings.find((t) => t.id === input.timing)?.label}.{' '}
                  {copy.paths.find((p) => p.id === path)?.label}.
                </p>
                {estimate.rows.length ? (
                  <dl className={styles.breakdown}>
                    {estimate.rows.map((row) => (
                      <div key={row.id}>
                        <dt>
                          <strong>{row.label}</strong>
                          <small>
                            {row.count.toLocaleString('en-US')} × {money(row.rate)}
                            {row.id === 'earn'
                              ? ` (${estimate.completed} ${copy.completedSummary}, ${estimate.planned} ${copy.plannedSummary})`
                              : ''}
                          </small>
                        </dt>
                        <dd>{money(row.amount)}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p>{copy.zero}</p>
                )}
                {path === 'future' && <p className={styles.notice}>{copy.futureNote}</p>}
                <details className={styles.requirements}>
                  <summary>{copy.assumptionsTitle}</summary>
                  <p>{copy.baseNote}</p>
                  {copy.addons
                    .filter((a) => input.selected[a.id as AddonId])
                    .map((a) => (
                      <p key={a.id}>
                        <strong>{a.label}: </strong>
                        {a.eligibility}
                      </p>
                    ))}
                </details>
                <p className={styles.notice}>{copy.disclaimer}</p>
                <div className={styles.actions}>
                  <a className={styles.primary} href={copy.contactHref}>
                    {copy.contact}
                  </a>
                  <a href={copy.rulesHref}>{copy.rulesLink}</a>
                </div>
                <div className={styles.actions}>
                  <button type="button" onClick={() => move(1)}>
                    {copy.edit}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPath('');
                      setInput(initialInput);
                      move(0);
                    }}
                  >
                    {copy.reset}
                  </button>
                </div>
              </>
            )
          )}
          <p className={styles.privacy}>{copy.privacy}</p>
        </div>
        <noscript>
          <p>
            Enable JavaScript to use the calculator, or{' '}
            <a href={copy.rulesHref}>{copy.rulesLink}</a>.
          </p>
        </noscript>
      </div>
    </section>
  );
}
