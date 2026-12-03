import { FormEvent, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { BUDGET_TIERS } from '../data/agencyData';
import { BookingFormValues, BookingValidationErrors, validateBookingForm } from '../utils/campaignCalc';
import { KineticButton } from './KineticButton';

export function ContactSection() {
  const [values, setValues] = useState<BookingFormValues>({
    name: '',
    email: '',
    brand: '',
    budget: BUDGET_TIERS[1],
    goal: '',
  });
  const [errors, setErrors] = useState<BookingValidationErrors>({});
  const [submittedBrief, setSubmittedBrief] = useState<BookingFormValues | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateBookingForm(values);
    setErrors(validation);
    if (Object.keys(validation).length === 0) {
      setSubmittedBrief(values);
    }
  };

  return (
    <section id="contact" className="relative py-24 md:py-32 px-6 border-t border-white/12 hng-cta-band">
      <div className="mx-auto max-w-[1240px]">
        <div className="grid gap-12 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#EF233C]">
              Book Strategy Call
            </p>
            <h2 className="mt-3 font-display text-5xl md:text-6xl text-white leading-[0.92]">
              LET&apos;S MAKE YOUR NEXT CAMPAIGN BIGGER.
            </h2>
            <p className="mt-5 text-sm md:text-base text-neutral-300 leading-relaxed">
              Share your channel handles and monthly volume target. Within 24 hours, our executive producer and growth strategist will send a custom creative teardown.
            </p>

            <div className="mt-8 space-y-4 border-t border-white/12 pt-6 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Production Stages</span>
                <span className="font-medium text-white">Los Angeles · New York · Remote</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Direct Inquiries</span>
                <a
                  href="mailto:hello@vishionlabs.com"
                  className="font-medium text-[#3B82F6] hover:underline"
                >
                  hello@vishionlabs.com
                </a>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Turnaround SLA</span>
                <span className="font-mono text-white tabular-nums">72 Hours / Batch</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-white/12 bg-[#0B0C11]/97 p-6 md:p-8">
              {submittedBrief ? (
                <div data-testid="booking-confirmation" className="space-y-5 py-4">
                  <div className="flex items-center gap-3 text-white">
                    <CheckCircle2 className="h-6 w-6 text-[#3B82F6] shrink-0" aria-hidden="true" />
                    <h3 className="font-display text-3xl">STRATEGY BRIEF RECEIVED</h3>
                  </div>
                  <p className="text-sm text-neutral-300 leading-relaxed">
                    Thank you, <strong className="text-white">{submittedBrief.name}</strong>. Our production lead has queued an audit for{' '}
                    <strong className="text-white">{submittedBrief.brand}</strong> and will email{' '}
                    <strong className="text-white">{submittedBrief.email}</strong> within one business day.
                  </p>
                  <div className="rounded-xl border border-white/10 bg-[#141419] p-4 text-xs text-neutral-300 space-y-1.5">
                    <p>
                      <span className="text-neutral-400">Retainer Tier:</span> {submittedBrief.budget}
                    </p>
                    <p>
                      <span className="text-neutral-400">Sprint Objective:</span> {submittedBrief.goal}
                    </p>
                  </div>
                  <KineticButton
                    onClick={() => {
                      setSubmittedBrief(null);
                      setValues({
                        name: '',
                        email: '',
                        brand: '',
                        budget: BUDGET_TIERS[1],
                        goal: '',
                      });
                    }}
                    text="Submit Another Brief"
                    variant="dark"
                    rightIcon="none"
                    className="px-5 py-2.5 text-xs font-semibold tracking-wide"
                  />
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="lead-name" className="block text-xs font-medium uppercase tracking-[0.06em] text-neutral-300">
                        Full Name
                      </label>
                      <input
                        id="lead-name"
                        type="text"
                        value={values.name}
                        onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
                        placeholder="Maya Lin"
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#08080B] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-[#3B82F6] focus:outline-none"
                      />
                      {errors.name && (
                        <p role="alert" className="mt-1 text-xs text-[#EF233C]">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="lead-email" className="block text-xs font-medium uppercase tracking-[0.06em] text-neutral-300">
                        Work Email
                      </label>
                      <input
                        id="lead-email"
                        type="email"
                        value={values.email}
                        onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
                        placeholder="maya@brand.com"
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#08080B] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-[#3B82F6] focus:outline-none"
                      />
                      {errors.email && (
                        <p role="alert" className="mt-1 text-xs text-[#EF233C]">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="lead-brand" className="block text-xs font-medium uppercase tracking-[0.06em] text-neutral-300">
                        Brand or Primary Handle
                      </label>
                      <input
                        id="lead-brand"
                        type="text"
                        value={values.brand}
                        onChange={(e) => setValues((v) => ({ ...v, brand: e.target.value }))}
                        placeholder="@kinetixaudio"
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#08080B] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-[#3B82F6] focus:outline-none"
                      />
                      {errors.brand && (
                        <p role="alert" className="mt-1 text-xs text-[#EF233C]">
                          {errors.brand}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="lead-budget" className="block text-xs font-medium uppercase tracking-[0.06em] text-neutral-300">
                        Monthly Retainer Tier
                      </label>
                      <select
                        id="lead-budget"
                        value={values.budget}
                        onChange={(e) => setValues((v) => ({ ...v, budget: e.target.value }))}
                        className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#08080B] px-3.5 py-2.5 text-sm text-white focus:border-[#3B82F6] focus:outline-none"
                      >
                        {BUDGET_TIERS.map((tier) => (
                          <option key={tier} value={tier}>
                            {tier}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="lead-goal" className="block text-xs font-medium uppercase tracking-[0.06em] text-neutral-300">
                      Primary Growth Objective
                    </label>
                    <textarea
                      id="lead-goal"
                      rows={3}
                      value={values.goal}
                      onChange={(e) => setValues((v) => ({ ...v, goal: e.target.value }))}
                      placeholder="Tell us what channels you want to scale and your target monthly clip volume."
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#08080B] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-[#3B82F6] focus:outline-none"
                    />
                    {errors.goal && (
                      <p role="alert" className="mt-1 text-xs text-[#EF233C]">
                        {errors.goal}
                      </p>
                    )}
                  </div>

                  <KineticButton
                    type="submit"
                    text="Request Discovery Audit"
                    variant="crimson"
                    rightIcon="arrow-up-right"
                    className="w-full sm:w-auto px-7 py-3.5 text-sm font-semibold tracking-wide"
                  />
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
