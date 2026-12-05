"use client";

import { CHANNELS } from "@/lib/channels";
import { GOALS, type CampaignInput, type ChannelId, type Goal } from "@/lib/types";

type Props = {
  value: CampaignInput;
  errors: Record<string, string>;
  pending: boolean;
  error: string | null;
  hasDocument: boolean;
  onChange: (value: CampaignInput) => void;
  onSubmit: () => void;
  onExample: () => void;
};

function RequiredMark() {
  return (
    <>
      <span className="req" aria-hidden="true">
        {" "}
        *
      </span>
      <span className="sr-only"> required</span>
    </>
  );
}

export function AssignmentForm({
  value,
  errors,
  pending,
  error,
  hasDocument,
  onChange,
  onSubmit,
  onExample,
}: Props) {
  function update<K extends keyof CampaignInput>(key: K, next: CampaignInput[K]) {
    onChange({ ...value, [key]: next });
  }

  function toggleChannel(id: ChannelId) {
    const channels = value.channels.includes(id)
      ? value.channels.filter((item) => item !== id)
      : [...value.channels, id];
    update("channels", channels);
  }

  return (
    <form
      id="assignment"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      noValidate
    >
      <p className="section-label">01 Assignment</p>
      <h2>The assignment</h2>
      <p className="section-note">
        This is the only context Grok gets. Leave a fact out, and the brief will not invent one.
      </p>
      <p className="form-note">Fields marked with an asterisk are required.</p>

      <div className="field">
        <label htmlFor="brand">
          Brand or product
          <RequiredMark />
        </label>
        <input
          id="brand"
          name="brand"
          value={value.brand}
          maxLength={120}
          required
          aria-invalid={Boolean(errors.brand)}
          aria-describedby={errors.brand ? "brand-error" : undefined}
          placeholder="Weekday oat brand"
          onChange={(event) => update("brand", event.target.value)}
        />
        {errors.brand && (
          <p id="brand-error" className="field-error">
            {errors.brand}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="audience">
          Audience
          <RequiredMark />
        </label>
        <textarea
          id="audience"
          name="audience"
          value={value.audience}
          maxLength={400}
          required
          aria-invalid={Boolean(errors.audience)}
          aria-describedby={errors.audience ? "audience-error" : undefined}
          placeholder="People who eat breakfast in the car"
          onChange={(event) => update("audience", event.target.value)}
        />
        {errors.audience && (
          <p id="audience-error" className="field-error">
            {errors.audience}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="goal">
          Goal
          <RequiredMark />
        </label>
        <select
          id="goal"
          name="goal"
          value={value.goal}
          aria-invalid={Boolean(errors.goal)}
          aria-describedby={errors.goal ? "goal-error" : undefined}
          onChange={(event) => update("goal", event.target.value as Goal)}
        >
          {GOALS.map((goal) => (
            <option key={goal.id} value={goal.id}>
              {goal.label}
            </option>
          ))}
        </select>
        {errors.goal && (
          <p id="goal-error" className="field-error">
            {errors.goal}
          </p>
        )}
      </div>

      <fieldset
        className="field"
        aria-invalid={Boolean(errors.channels)}
        aria-describedby={errors.channels ? "channels-error" : undefined}
      >
        <legend>
          Channels
          <RequiredMark />
        </legend>
        <div className="channels">
          {CHANNELS.map((channel) => {
            const checked = value.channels.includes(channel.id);
            return (
              <label key={channel.id} className="channel">
                <input
                  type="checkbox"
                  name="channels"
                  value={channel.id}
                  checked={checked}
                  onChange={() => toggleChannel(channel.id)}
                />
                <span>
                  <span className="channel-name">{channel.label}</span>
                  <span className="channel-spec">{channel.summary}</span>
                </span>
              </label>
            );
          })}
        </div>
        {errors.channels && (
          <p id="channels-error" className="field-error">
            {errors.channels}
          </p>
        )}
      </fieldset>

      <div className="field">
        <label htmlFor="tone">
          Tone
          <RequiredMark />
        </label>
        <input
          id="tone"
          name="tone"
          list="tone-suggestions"
          value={value.tone}
          maxLength={160}
          required
          aria-invalid={Boolean(errors.tone)}
          aria-describedby={errors.tone ? "tone-error" : undefined}
          placeholder="Plainspoken, a little dry"
          onChange={(event) => update("tone", event.target.value)}
        />
        <datalist id="tone-suggestions">
          <option value="Plainspoken" />
          <option value="Warm and direct" />
          <option value="Formal" />
          <option value="Dry, a little wry" />
          <option value="Urgent, but not loud" />
          <option value="Calm" />
        </datalist>
        {errors.tone && (
          <p id="tone-error" className="field-error">
            {errors.tone}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="budget">Budget range</label>
        <input
          id="budget"
          name="budget"
          value={value.budget}
          maxLength={80}
          aria-invalid={Boolean(errors.budget)}
          aria-describedby={errors.budget ? "budget-error" : undefined}
          placeholder="20 to 40 thousand a month"
          onChange={(event) => update("budget", event.target.value)}
        />
        {errors.budget && (
          <p id="budget-error" className="field-error">
            {errors.budget}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="offer">
          Key offer
          <RequiredMark />
        </label>
        <input
          id="offer"
          name="offer"
          value={value.offer}
          maxLength={300}
          required
          aria-invalid={Boolean(errors.offer)}
          aria-describedby={errors.offer ? "offer-error" : undefined}
          placeholder="First bag ships free"
          onChange={(event) => update("offer", event.target.value)}
        />
        {errors.offer && (
          <p id="offer-error" className="field-error">
            {errors.offer}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="must-say">Must say</label>
        <textarea
          id="must-say"
          name="mustSay"
          value={value.mustSay}
          maxLength={500}
          aria-invalid={Boolean(errors.mustSay)}
          aria-describedby={errors.mustSay ? "must-say-error" : undefined}
          placeholder="The first bag ships free"
          onChange={(event) => update("mustSay", event.target.value)}
        />
        {errors.mustSay && (
          <p id="must-say-error" className="field-error">
            {errors.mustSay}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="must-avoid">Must avoid</label>
        <textarea
          id="must-avoid"
          name="mustAvoid"
          value={value.mustAvoid}
          maxLength={500}
          aria-invalid={Boolean(errors.mustAvoid)}
          aria-describedby={errors.mustAvoid ? "must-avoid-error" : undefined}
          placeholder="No weight-loss claims"
          onChange={(event) => update("mustAvoid", event.target.value)}
        />
        {errors.mustAvoid && (
          <p id="must-avoid-error" className="field-error">
            {errors.mustAvoid}
          </p>
        )}
      </div>

      {error && (
        <div className="alert" role="alert">
          {error}
        </div>
      )}

      <div className="form-actions">
        <button className="submit" type="submit" disabled={pending}>
          {pending ? "Drafting" : "Draft the brief"}
        </button>
        <button className="text-button" type="button" onClick={onExample} disabled={pending}>
          View a worked example
        </button>
        {hasDocument && (
          <a className="text-button" href="#brief">
            Read the brief
          </a>
        )}
      </div>
      {pending && (
        <>
          <div className="progress" aria-hidden="true">
            <span />
          </div>
          <p className="sr-only" role="status">
            Drafting the brief. This can take a little while.
          </p>
        </>
      )}
      <p className="form-note">The request runs on the server. The API key never reaches the browser.</p>
    </form>
  );
}
