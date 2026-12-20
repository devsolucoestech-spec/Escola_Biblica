import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";

const SPRING = { mass: 0.1, stiffness: 150, damping: 12 };
const REST = 40;
const PEEK = 80;
const ICON_REST = 20;
const ICON_PEEK = 40;
const RANGE = 150;

export function FloatingDockVertical({ items, active, onSelect }) {
  const mouseY = useMotionValue(Infinity);

  return (
    <motion.div
      onMouseMove={(event) => mouseY.set(event.clientY)}
      onMouseLeave={() => mouseY.set(Infinity)}
      className="menu-dock"
    >
      {items.map((item) => (
        item.separator ? (
          <span key={item.title} className="menu-dock-separator" aria-hidden="true" />
        ) : (
          <DockIcon
            key={item.id}
            mouseY={mouseY}
            item={item}
            active={active === item.id}
            onSelect={() => onSelect(item.id)}
          />
        )
      ))}
    </motion.div>
  );
}

function DockIcon({ mouseY, item, active, onSelect }) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const distance = useTransform(mouseY, (value) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { y: 0, height: 0 };
    return value - bounds.y - bounds.height / 2;
  });

  const width = useSpring(useTransform(distance, [-RANGE, 0, RANGE], [REST, PEEK, REST]), SPRING);
  const height = useSpring(useTransform(distance, [-RANGE, 0, RANGE], [REST, PEEK, REST]), SPRING);
  const widthIcon = useSpring(useTransform(distance, [-RANGE, 0, RANGE], [ICON_REST, ICON_PEEK, ICON_REST]), SPRING);
  const heightIcon = useSpring(useTransform(distance, [-RANGE, 0, RANGE], [ICON_REST, ICON_PEEK, ICON_REST]), SPRING);

  const sizeStyle = reduceMotion ? { width: REST, height: REST } : { width, height };
  const iconStyle = reduceMotion ? { width: ICON_REST, height: ICON_REST } : { width: widthIcon, height: heightIcon };
  const Icon = item.Icon;

  return (
    <button
      type="button"
      className={active ? "menu-dock-link is-active" : "menu-dock-link"}
      aria-label={item.title}
      onClick={onSelect}
    >
      <motion.div
        ref={ref}
        style={sizeStyle}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="menu-dock-icon"
      >
        <AnimatePresence>
          {hovered ? (
            <motion.div
              initial={{ opacity: 0, x: -6, y: "-50%" }}
              animate={{ opacity: 1, x: 0, y: "-50%" }}
              exit={{ opacity: 0, x: -4, y: "-50%" }}
              className="menu-dock-label"
            >
              {item.title}
            </motion.div>
          ) : null}
        </AnimatePresence>
        <motion.div style={iconStyle} className="menu-dock-glyph">
          <Icon strokeWidth={1.7} />
        </motion.div>
      </motion.div>
    </button>
  );
}
