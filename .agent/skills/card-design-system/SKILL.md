---
name: card-design-system
description: Design system standard for card surfaces, hover states, borders, border color, and concentric border radius across the portfolio. Use when creating, auditing, or updating any card component.
---

# Card Design System (Surface, Borders & Concentric Radius)

## 1. Standard Card, Button & Icon Surface Contract

All cards, outline buttons, and icon containers across the portfolio share one cohesive border and radius system:

- **Default Border Width:** `border-2` (`2px`) — never `border` (1px) on cards or outline buttons.
- **Default Border Color:** `border-secondary` — if a hover border shift is needed, use `hover:border-secondary/80` (or keep `border-secondary` with `hover:bg-card`).
- **Outer Card Radius:** `rounded-3xl` (`24px` / `1.5rem`)
- **Card Surface & Hover:** `bg-muted/20 hover:bg-card transition-colors`
- **Buttons & Small Icons:** Use `rounded-xl` (`12px`) consistently for slightly-rounded buttons and icon containers (`size-9` / `size-10`), or `rounded-full` for primary pill CTAs.
- **Primary Filled Pills:** `bg-primary text-primary-foreground border-2 border-primary` (matched background and border).
- **No Stark White or Dull Accent Borders:** Never use `border-primary` on cards/icon outlines, and avoid dull `border-destructive/50`.
- **No Double Borders on Nested Boxes:** On concentric nested icon boxes (`rounded-3xl p-2` → `rounded-2xl`), put `border-2 border-secondary` on the outer container only, and `bg-secondary` (borderless) on the inner container.

```tsx
<div className="rounded-3xl border-2 border-secondary bg-muted/20 hover:bg-card transition-colors ...">
```

### Mistakes Found in Initial Audit
1. **Inconsistent border widths:** Mixed `border` (1px), `border-2` (2px), and `border-none ring-1` (`project-card.tsx`).
2. **Inconsistent border colors:** Mixed `border-primary/20` (`hero.tsx`), `border-green-500/20` (`about.tsx`), `border-border/50` (`reflection-card.tsx`), `border-border` (`micro-cards.tsx`), and default `border`.
3. **Inconsistent outer roundness:** Mixed `rounded-xl` (12px), `rounded-2xl` (16px), `rounded-3xl` (24px), and `rounded-[2rem]` (32px).

---

## 2. Concentric Border Radius Rule

Nested rounded containers must share the same center of curvature so corners never pinch or look uneven:

$$\text{outer\_radius} = \text{inner\_radius} + \text{padding}$$

Equivalently:

$$\text{inner\_radius} = \max(0,\; \text{outer\_radius} - \text{padding})$$

### Tailwind Quick-Reference

| Outer Radius | Padding | Inner Radius |
| :--- | :--- | :--- |
| `rounded-3xl` (`24px`) | `p-2` (`8px`) | `rounded-2xl` (`16px`) |
| `rounded-3xl` (`24px`) | `p-3` (`12px`) | `rounded-xl` (`12px`) |
| `rounded-3xl` (`24px`) | `p-4` (`16px`) | `rounded-lg` (`8px`) |
| `rounded-[20px]` (`20px`) | `p-2` (`8px`) | `rounded-xl` (`12px`) |
| `rounded-2xl` (`16px`) | `p-2` (`8px`) | `rounded-lg` (`8px`) |

### Example (Blog Card)
```tsx
{/* Outer: 24px (rounded-3xl), Padding: 8px (p-2) -> Inner: 16px (rounded-2xl) */}
<Link className="rounded-3xl border-2 border-secondary bg-card p-2">
  <div className="overflow-hidden rounded-2xl">
    <Image ... />
  </div>
</Link>
```
