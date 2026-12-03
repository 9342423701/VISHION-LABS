export type PlatformChannel = 'reels' | 'tiktok' | 'shorts' | 'linkedin';

export interface EstimatorInput {
  clipsPerMonth: number;
  channels: PlatformChannel[];
  paidAmplification: boolean;
}

export interface EstimatorOutput {
  monthlyDeliverables: number;
  estimatedMonthlyViews: number;
  shootDaysRequired: number;
  projectedLeadLiftPct: number;
  formattedViews: string;
}

export function estimateCampaignOutput(input: EstimatorInput): EstimatorOutput {
  const clips = Math.max(4, Math.min(60, Math.round(input.clipsPerMonth)));
  const activeChannels = Math.max(1, input.channels.length);

  // Each base cut is adapted per platform aspect/hook variant
  const monthlyDeliverables = clips * activeChannels;

  // Conservative agency baseline per vertical cut across channels
  const channelMultiplier = 1 + (activeChannels - 1) * 0.58;
  const paidMultiplier = input.paidAmplification ? 1.85 : 1.0;
  const rawViews = Math.round(clips * 48500 * channelMultiplier * paidMultiplier);

  const shootDaysRequired = clips <= 12 ? 1 : clips <= 28 ? 2 : 3;
  const projectedLeadLiftPct = Math.round(
    35 + clips * 3.2 + activeChannels * 18 + (input.paidAmplification ? 48 : 0),
  );

  const formattedViews =
    rawViews >= 1_000_000
      ? `${(rawViews / 1_000_000).toFixed(1)}M`
      : `${Math.round(rawViews / 1_000)}K`;

  return {
    monthlyDeliverables,
    estimatedMonthlyViews: rawViews,
    shootDaysRequired,
    projectedLeadLiftPct,
    formattedViews,
  };
}

export interface BookingFormValues {
  name: string;
  email: string;
  brand: string;
  budget: string;
  goal: string;
}

export interface BookingValidationErrors {
  name?: string;
  email?: string;
  brand?: string;
  goal?: string;
}

export function validateBookingForm(values: BookingFormValues): BookingValidationErrors {
  const errors: BookingValidationErrors = {};

  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = 'Enter your full name (at least 2 characters).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!values.email.trim() || !emailPattern.test(values.email.trim())) {
    errors.email = 'Enter a valid work email address.';
  }

  if (!values.brand.trim() || values.brand.trim().length < 2) {
    errors.brand = 'Enter your brand name or social handle.';
  }

  if (!values.goal.trim() || values.goal.trim().length < 10) {
    errors.goal = 'Share a brief 1-sentence growth target (10+ characters).';
  }

  return errors;
}
