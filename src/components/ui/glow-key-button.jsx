import * as React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import './glow-key-button.css';

export const GLOW_KEY_VARIANTS = ['dark', 'light', 'cyan', 'emerald', 'violet', 'amber', 'rose'];
export const GLOW_KEY_GLOWS = ['prism', 'ocean', 'sunset', 'mint', 'mono', 'none'];
export const GLOW_KEY_SIZES = ['sm', 'md', 'lg', 'xl', 'icon'];
export const GLOW_KEY_FONTS = ['pixel', 'mono', 'sans'];
export const GLOW_KEY_BEZELS = ['none', 'auto', 'light', 'dark'];

/**
 * Tactile frosted-bezel keycap button with recessed pill well & ambient glow.
 * Supports shadcn-style variants, glow palettes, sizes, icons, and Link/anchor/button rendering.
 */
const GlowKeyButton = React.forwardRef(
  (
    {
      className,
      variant = 'dark',
      glow = 'none',
      size = 'md',
      font = 'pixel',
      bezel = 'none',
      icon,
      iconRight,
      loading = false,
      disabled = false,
      to,
      href,
      render,
      children,
      type = 'button',
      ...props
    },
    ref,
  ) => {
    const safeVariant = GLOW_KEY_VARIANTS.includes(variant) ? variant : 'dark';
    const safeGlow = GLOW_KEY_GLOWS.includes(glow) ? glow : 'none';
    const safeSize = GLOW_KEY_SIZES.includes(size) ? size : 'md';
    const safeFont = GLOW_KEY_FONTS.includes(font) ? font : 'pixel';
    const safeBezel = GLOW_KEY_BEZELS.includes(bezel) ? bezel : 'none';
    const isDisabled = disabled || loading;

    const classes = cn(
      'gkb',
      `gkb--${safeVariant}`,
      `gkb--glow-${safeGlow}`,
      `gkb--${safeSize}`,
      `gkb--font-${safeFont}`,
      `gkb--bezel-${safeBezel}`,
      className,
    );

    const content = (
      <span className="gkb__body">
        <span className="gkb__well">
          {loading ? (
            <span className="gkb__spinner" aria-hidden="true" />
          ) : (
            icon && (
              <span className="gkb__icon gkb__icon--left" aria-hidden="true">
                {icon}
              </span>
            )
          )}
          {children && <span className="gkb__label">{children}</span>}
          {!loading && iconRight && (
            <span className="gkb__icon gkb__icon--right" aria-hidden="true">
              {iconRight}
            </span>
          )}
        </span>
      </span>
    );

    if (render) {
      return React.cloneElement(render, {
        ref,
        className: cn(classes, render.props?.className),
        'aria-disabled': isDisabled || undefined,
        'aria-busy': loading || undefined,
        ...props,
        children: content,
      });
    }

    if (to) {
      return (
        <Link
          ref={ref}
          to={to}
          className={classes}
          aria-disabled={isDisabled || undefined}
          aria-busy={loading || undefined}
          {...props}
        >
          {content}
        </Link>
      );
    }

    if (href) {
      return (
        <a
          ref={ref}
          href={href}
          className={classes}
          aria-disabled={isDisabled || undefined}
          aria-busy={loading || undefined}
          {...props}
        >
          {content}
        </a>
      );
    }

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={classes}
        {...props}
      >
        {content}
      </button>
    );
  },
);

GlowKeyButton.displayName = 'GlowKeyButton';

export { GlowKeyButton };
