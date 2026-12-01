import { ReactNode, useEffect, useState, PointerEvent } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useReducedMotion } from "../../lib/useReducedMotion";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";

const MotionLink = motion.create(Link);

interface MagneticButtonProps {
  children: ReactNode;
  onClick?: () => void;
  /** react-router target */
  to?: string;
  /** plain anchor target (hash links, external) */
  href?: string;
  type?: "button" | "submit";
  strength?: number;
  variant?: "primary" | "ghost";
  size?: "md" | "lg";
  arrow?: boolean;
  disabled?: boolean;
  className?: string;
}

const variantClasses = {
  primary:
    "bg-ink text-white shadow-[0_18px_40px_-16px_rgba(17,1,40,0.55)] hover:bg-[#26104D]",
  ghost:
    "border border-line-strong bg-white text-ink hover:border-ink",
};

const sizeClasses = {
  md: "min-h-[48px] px-6 py-3 rounded-[14px] text-[0.98rem]",
  lg: "min-h-[60px] px-8 py-4 rounded-[18px] text-[1.1rem]",
};

export function MagneticButton({
  children,
  onClick,
  to,
  href,
  type = "button",
  strength = 0.25,
  variant = "primary",
  size = "md",
  arrow = true,
  disabled = false,
  className = "",
}: MagneticButtonProps) {
  const reducedMotion = useReducedMotion();
  const [finePointer, setFinePointer] = useState(false);

  useEffect(() => {
    setFinePointer(window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  }, []);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const springX = useSpring(mx, { stiffness: 220, damping: 18 });
  const springY = useSpring(my, { stiffness: 220, damping: 18 });
  const labelX = useTransform(springX, (v) => v * 0.35);
  const labelY = useTransform(springY, (v) => v * 0.35);

  const magnetic = finePointer && !reducedMotion && !disabled;

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (!magnetic) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - (rect.left + rect.width / 2)) * strength);
    my.set((e.clientY - (rect.top + rect.height / 2)) * strength);
  };

  const handlePointerLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const baseClassName = `group relative inline-flex cursor-pointer items-center justify-center gap-2 font-extrabold transition-[box-shadow,background-color,border-color] duration-300 disabled:opacity-60 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;

  const sharedProps = {
    className: baseClassName,
    style: { x: springX, y: springY },
    onPointerMove: handlePointerMove,
    onPointerLeave: handlePointerLeave,
    onClick,
  };

  const inner = (
    <motion.span style={{ x: labelX, y: labelY }} className="inline-flex items-center gap-2">
      {children}
      {arrow && (
        <ArrowRight className={`h-[1.1em] w-[1.1em] transition-transform duration-300 group-hover:translate-x-1 ${variant === "primary" ? "text-mint" : "text-blue-ink"}`} />
      )}
    </motion.span>
  );

  if (to) {
    return (
      <MotionLink to={to} {...sharedProps}>
        {inner}
      </MotionLink>
    );
  }

  if (href) {
    return (
      <motion.a href={href} {...sharedProps}>
        {inner}
      </motion.a>
    );
  }

  return (
    <motion.button type={type} disabled={disabled} {...sharedProps}>
      {inner}
    </motion.button>
  );
}
