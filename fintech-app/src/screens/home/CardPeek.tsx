import { motion } from "framer-motion";
import type { BankCard } from "@/data/cards";

const PEEK = 20; // px of each card visible at rest
const PULL = 34; // px a card slides out on hover
const OPEN_AT = 64; // drag distance that commits to opening the card

/**
 * Real cards parked just past the right edge of the screen, so only a sliver shows.
 * Hover (or press) pulls a card part-way out; drag it far enough, or tap it, to slide
 * over to that card on the Cards page.
 */
export function CardPeek({
  cards,
  onOpen,
}: {
  cards: BankCard[];
  onOpen: (id: string) => void;
}) {
  const shown = cards.slice(0, 3);
  return (
    <div
      className="absolute right-0 top-0 z-0"
      style={{ width: shown.length * PEEK, bottom: -55 }}
    >
      {shown.map((c, i) => (
        // Outer layer owns hover, inner layer owns drag, so the two never fight over `x`.
        <motion.div
          key={c.id}
          className="absolute"
          style={{ left: i * PEEK, top: i * 6, bottom: 0, width: 250, zIndex: i }}
          initial={{ x: 0 }}
          whileHover={{ x: -PULL }}
          whileTap={{ x: -PULL - 8 }}
          transition={{ type: "spring", stiffness: 420, damping: 30 }}
        >
          <motion.button
            type="button"
            data-home-card={c.id}
            aria-label={`Open card ending ${c.last4}`}
            drag="x"
            dragConstraints={{ left: -120, right: 0 }}
            dragElastic={0.12}
            dragSnapToOrigin
            onTap={() => onOpen(c.id)}
            onDragEnd={(_, info) => {
              if (info.offset.x < -OPEN_AT || info.velocity.x < -500) onOpen(c.id);
            }}
            className="home-card"
            style={{ background: c.bg, opacity: c.frozen ? 0.6 : 1 }}
          >
            <span className="home-card-chip" />
            <span className="home-card-last4">{c.last4}</span>
          </motion.button>
        </motion.div>
      ))}
    </div>
  );
}
