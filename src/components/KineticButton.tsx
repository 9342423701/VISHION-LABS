import { useRef, AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react';

type ButtonVariant = 'crimson' | 'outline' | 'dark' | 'blue' | 'link';

interface BaseProps {
  text: string;
  variant?: ButtonVariant;
  leftIcon?: ReactNode;
  rightIcon?: 'arrow-right' | 'arrow-down-right' | 'arrow-up-right' | 'none';
  className?: string;
}

type AnchorProps = BaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> & {
    href: string;
  };

type NativeButtonProps = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
    href?: undefined;
  };

export type KineticButtonProps = AnchorProps | NativeButtonProps;

function updatePointerTrack(
  el: HTMLElement | null,
  clientX: number,
  clientY: number,
  reset = false,
) {
  if (!el) return;
  if (reset) {
    el.style.setProperty('--mx', '50%');
    el.style.setProperty('--my', '50%');
    el.style.transform = 'translate3d(0px, 0px, 0px)';
    return;
  }
  const rect = el.getBoundingClientRect();
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  const pctX = Math.max(0, Math.min(100, (x / Math.max(1, rect.width)) * 100));
  const pctY = Math.max(0, Math.min(100, (y / Math.max(1, rect.height)) * 100));
  el.style.setProperty('--mx', `${pctX.toFixed(1)}%`);
  el.style.setProperty('--my', `${pctY.toFixed(1)}%`);

  const nudgeX = ((pctX - 50) / 50) * 3;
  const nudgeY = ((pctY - 50) / 50) * 2;
  el.style.transform = `translate3d(${nudgeX.toFixed(1)}px, ${nudgeY.toFixed(1)}px, 0px)`;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  crimson:
    'bg-[#DC2626] text-white border border-[#DC2626] hover:border-[#2563EB]',
  blue:
    'bg-[#2563EB] text-white border border-[#2563EB] hover:border-[#DC2626]',
  outline:
    'bg-transparent text-white border border-white/30 hover:text-[#07080D] hover:border-white',
  dark:
    'bg-[#0D0E14] text-white border border-white/20 hover:border-[#2563EB]',
  link:
    'bg-transparent text-neutral-300 border border-white/20 hover:text-white hover:border-[#2563EB]',
};

const FILL_BG_CLASSES: Record<ButtonVariant, string> = {
  crimson: 'bg-[#2563EB]',
  blue: 'bg-[#DC2626]',
  outline: 'bg-white',
  dark: 'bg-[#2563EB]',
  link: 'bg-[#2563EB]',
};

function renderRightIcon(rightIcon?: BaseProps['rightIcon']) {
  if (rightIcon === 'none') return null;
  if (rightIcon === 'arrow-right') {
    return <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />;
  }
  if (rightIcon === 'arrow-down-right') {
    return <ArrowDownRight className="w-4 h-4 shrink-0" aria-hidden="true" />;
  }
  if (rightIcon === 'arrow-up-right') {
    return <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />;
  }
  return null;
}

export function KineticButton(props: KineticButtonProps) {
  const elRef = useRef<HTMLElement | null>(null);

  const {
    text,
    variant = 'crimson',
    leftIcon,
    rightIcon = 'arrow-up-right',
    className = '',
    ...rest
  } = props;

  const baseStyles = [
    'kinetic-btn rounded-full whitespace-nowrap shrink-0 cursor-pointer',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]',
    VARIANT_CLASSES[variant],
    className,
  ].join(' ');

  const iconEl = renderRightIcon(rightIcon);

  const content = (
    <>
      <span className={`kinetic-btn-fill ${FILL_BG_CLASSES[variant]}`} aria-hidden="true" />
      <span className="kinetic-btn-glow" aria-hidden="true" />
      <span className="kinetic-label-track">
        <span className="kinetic-label-primary">
          {leftIcon}
          <span>{text}</span>
          {iconEl}
        </span>
        <span className="kinetic-label-clone" aria-hidden="true">
          {leftIcon}
          <span>{text}</span>
          {iconEl}
        </span>
      </span>
    </>
  );

  const pointerHandlers = {
    onPointerEnter: (e: React.PointerEvent<HTMLElement>) => {
      updatePointerTrack(elRef.current, e.clientX, e.clientY, false);
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      updatePointerTrack(elRef.current, e.clientX, e.clientY, false);
    },
    onPointerLeave: (e: React.PointerEvent<HTMLElement>) => {
      updatePointerTrack(elRef.current, e.clientX, e.clientY, true);
    },
  };

  if ('href' in props && props.href !== undefined) {
    const anchorProps = rest as Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseProps>;
    return (
      <a
        {...anchorProps}
        ref={(node) => {
          elRef.current = node;
        }}
        href={props.href}
        onPointerEnter={(e) => {
          pointerHandlers.onPointerEnter(e);
          anchorProps.onPointerEnter?.(e);
        }}
        onPointerMove={(e) => {
          pointerHandlers.onPointerMove(e);
          anchorProps.onPointerMove?.(e);
        }}
        onPointerLeave={(e) => {
          pointerHandlers.onPointerLeave(e);
          anchorProps.onPointerLeave?.(e);
        }}
        className={baseStyles}
      >
        {content}
      </a>
    );
  }

  const buttonProps = rest as Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseProps>;
  return (
    <button
      type={buttonProps.type ?? 'button'}
      {...buttonProps}
      ref={(node) => {
        elRef.current = node;
      }}
      onPointerEnter={(e) => {
        pointerHandlers.onPointerEnter(e);
        buttonProps.onPointerEnter?.(e);
      }}
      onPointerMove={(e) => {
        pointerHandlers.onPointerMove(e);
        buttonProps.onPointerMove?.(e);
      }}
      onPointerLeave={(e) => {
        pointerHandlers.onPointerLeave(e);
        buttonProps.onPointerLeave?.(e);
      }}
      className={baseStyles}
    >
      {content}
    </button>
  );
}
