"use client";

import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { createContext, useContext, type ReactNode } from "react";

/**
 * How much the components move. `none` renders exactly what they render without a
 * provider; `subtle` fades pages, dialogs and alerts in; `full` also slides them and
 * staggers table rows. A person who asks their system for reduced motion always gets
 * `none`.
 */
export type MotionLevel = "none" | "subtle" | "full";

const MotionLevelContext = createContext<MotionLevel>("none");

export type MotionProviderProps = {
  level?: MotionLevel;
  children: ReactNode;
};

/** Turns on Motion animations for every component inside it. Without one, nothing animates. */
export function MotionProvider({
  level = "subtle",
  children,
}: MotionProviderProps) {
  const reduced = useReducedMotion();
  const effective: MotionLevel = reduced ? "none" : level;
  return (
    <MotionLevelContext.Provider value={effective}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </MotionLevelContext.Provider>
  );
}

/** The motion level in effect here: the provider's, `none` under reduced motion or with no provider. */
export function useMotionLevel(): MotionLevel {
  return useContext(MotionLevelContext);
}

const EASE = [0.2, 0.8, 0.2, 1] as const;

/** How an element enters at a level: the starting style and the transition, or null for none. */
export function enterMotion(
  level: MotionLevel,
  kind: "page" | "panel" | "item",
  index = 0,
) {
  if (level === "none") return null;
  const full = level === "full";
  const offset =
    kind === "panel"
      ? { scale: full ? 0.96 : 0.99 }
      : { y: full ? (kind === "page" ? 10 : 6) : 0 };
  return {
    initial: { opacity: 0, ...offset },
    animate: { opacity: 1, y: 0, scale: 1 },
    transition: {
      duration: full ? 0.22 : 0.15,
      ease: EASE,
      // Rows after the twelfth arrive together, so a long table never waits on its tail.
      delay: kind === "item" && full ? Math.min(index, 12) * 0.025 : 0,
    },
  };
}

export type PageTransitionProps = {
  /** Changes when the page changes (e.g. the route), which replays the entrance. */
  transitionKey: string;
  children: ReactNode;
  className?: string;
};

/**
 * Wraps a page's content so it fades (and with `full`, rises) in whenever `transitionKey`
 * changes. Enter only: the old page leaves at once, so nothing waits on an exit.
 */
export function PageTransition({
  transitionKey,
  children,
  className,
}: PageTransitionProps) {
  const enter = enterMotion(useMotionLevel(), "page");
  if (!enter)
    return (
      <div className={className} key={transitionKey}>
        {children}
      </div>
    );
  return (
    <motion.div className={className} key={transitionKey} {...enter}>
      {children}
    </motion.div>
  );
}

export type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Position in a list, for the stagger at `full`. */
  index?: number;
};

/** Fades its children in once, on mount, at the provider's level. */
export function Reveal({ children, className, index = 0 }: RevealProps) {
  const enter = enterMotion(useMotionLevel(), "item", index);
  if (!enter) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className} {...enter}>
      {children}
    </motion.div>
  );
}
