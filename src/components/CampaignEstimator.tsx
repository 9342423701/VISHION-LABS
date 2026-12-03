import { useMemo, useState } from 'react';
import { estimateCampaignOutput, PlatformChannel } from '../utils/campaignCalc';
import { KineticButton } from './KineticButton';

const CHANNELS: { id: PlatformChannel; label: string }[] = [
  { id: 'reels', label: 'Instagram Reels' },
  { id: 'tiktok', label: 'TikTok' },
  { id: 'shorts', label: 'YouTube Shorts' },
  { id: 'linkedin', label: 'LinkedIn Video' },
];

export function CampaignEstimator() {
  const [clipsPerMonth, setClipsPerMonth] = useState(16);
  const [selectedChannels, setSelectedChannels] = useState<PlatformChannel[]>(['reels', 'tiktok']);
  const [paidAmplification, setPaidAmplification] = useState(true);

  const output = useMemo(
    () =>
      estimateCampaignOutput({
        clipsPerMonth,
        channels: selectedChannels,
        paidAmplification,
      }),
    [clipsPerMonth, selectedChannels, paidAmplification],
  );

  const toggleChannel = (channel: PlatformChannel) => {
    setSelectedChannels((prev) => {
      if (prev.includes(channel)) {
        return prev.length > 1 ? prev.filter((c) => c !== channel) : prev;
      }
      return [...prev, channel];
    });
  };

  return (
    <div className="rounded-2xl border border-white/12 bg-[#0D0E14]/96 p-6 md:p-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-white/12 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#3B82F6]">
            Interactive Forecast
          </p>
          <h3 className="mt-2 font-display text-3xl md:text-4xl text-white">
            MONTHLY OUTPUT &amp; REACH ESTIMATOR
          </h3>
        </div>
        <p className="max-w-md text-sm text-neutral-300 leading-relaxed">
          Configure monthly clip cadence and active feeds to model shoot allocations and projected reach.
        </p>
      </div>

      <div className="mt-7 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="clips-slider" className="font-medium text-white">
                Hero Cuts Per Month
              </label>
              <span className="font-mono text-base font-semibold text-[#EF233C] tabular-nums">
                {clipsPerMonth} cuts
              </span>
            </div>
            <input
              id="clips-slider"
              type="range"
              min={8}
              max={40}
              step={2}
              value={clipsPerMonth}
              onChange={(e) => setClipsPerMonth(Number(e.target.value))}
              className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#EF233C]"
            />
            <div className="mt-2 flex justify-between font-mono text-[11px] text-neutral-400 tabular-nums">
              <span>8 CUTS</span>
              <span>24 CUTS</span>
              <span>40 CUTS</span>
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-white">Distribution Channels</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {CHANNELS.map((ch) => {
                const active = selectedChannels.includes(ch.id);
                return (
                  <KineticButton
                    key={ch.id}
                    onClick={() => toggleChannel(ch.id)}
                    aria-pressed={active}
                    text={ch.label}
                    variant={active ? 'blue' : 'dark'}
                    rightIcon="none"
                    className="px-4 py-2 text-xs font-semibold tracking-wide"
                  />
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-white/12 bg-[#141419] px-4 py-3.5">
            <div>
              <p className="text-sm font-medium text-white">Paid Social Whitelisting</p>
              <p className="text-xs text-neutral-400">Amplify organic winners into Meta &amp; TikTok ads</p>
            </div>
            <KineticButton
              role="switch"
              aria-checked={paidAmplification}
              aria-label="Toggle Paid Social Amplification"
              onClick={() => setPaidAmplification((v) => !v)}
              text={paidAmplification ? 'Enabled' : 'Organic Only'}
              variant={paidAmplification ? 'crimson' : 'dark'}
              rightIcon="none"
              className="px-4 py-1.5 text-xs font-semibold tracking-wide"
            />
          </div>
        </div>

        <div className="lg:col-span-6 grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-white/12 bg-[#141419] p-5">
            <p className="text-xs uppercase tracking-[0.08em] text-neutral-400">Est. Monthly Views</p>
            <p
              data-testid="estimator-views"
              className="mt-2 font-display text-4xl text-white tabular-nums"
            >
              {output.formattedViews}
            </p>
            <p className="mt-1 text-xs text-neutral-400">{selectedChannels.length} channel(s) active</p>
          </div>

          <div className="rounded-xl border border-white/12 bg-[#141419] p-5">
            <p className="text-xs uppercase tracking-[0.08em] text-neutral-400">Monthly Deliverables</p>
            <p
              data-testid="estimator-deliverables"
              className="mt-2 font-display text-4xl text-[#3B82F6] tabular-nums"
            >
              {output.monthlyDeliverables}
            </p>
            <p className="mt-1 text-xs text-neutral-400">Native aspect masters</p>
          </div>

          <div className="rounded-xl border border-white/12 bg-[#141419] p-5">
            <p className="text-xs uppercase tracking-[0.08em] text-neutral-400">Stage Allocation</p>
            <p className="mt-2 font-display text-4xl text-white tabular-nums">
              {output.shootDaysRequired} {output.shootDaysRequired === 1 ? 'DAY' : 'DAYS'}
            </p>
            <p className="mt-1 text-xs text-neutral-400">Monthly studio shoot</p>
          </div>

          <div className="rounded-xl border border-white/12 bg-[#141419] p-5">
            <p className="text-xs uppercase tracking-[0.08em] text-neutral-400">90-Day Lift Target</p>
            <p className="mt-2 font-display text-4xl text-[#EF233C] tabular-nums">
              +{output.projectedLeadLiftPct}%
            </p>
            <p className="mt-1 text-xs text-neutral-400">Inbound reach velocity</p>
          </div>
        </div>
      </div>
    </div>
  );
}
