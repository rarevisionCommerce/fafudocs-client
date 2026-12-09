import React from "react";
import { Affix, Transition, Paper, Group, Text, Button, ActionIcon, rem } from "@mantine/core";
import { IconFilterOff, IconShoppingCart, IconCheck, IconX } from "@tabler/icons-react";

export const reactSelectDarkStyles = {
  control: (base, state) => ({
    ...base,
    backgroundColor: "#090d14",
    borderColor: state.isFocused ? "#10b981" : "rgba(255, 255, 255, 0.1)",
    borderRadius: "10px",
    minHeight: "40px",
    boxShadow: state.isFocused ? "0 0 0 3px rgba(16, 185, 129, 0.18)" : "none",
    "&:hover": {
      borderColor: state.isFocused ? "#10b981" : "rgba(255, 255, 255, 0.22)",
    },
  }),
  menu: (base) => ({
    ...base,
    backgroundColor: "#0f1520",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "10px",
    zIndex: 40,
    overflow: "hidden",
  }),
  menuList: (base) => ({
    ...base,
    padding: "4px",
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? "rgba(16, 185, 129, 0.25)"
      : state.isFocused
      ? "rgba(255, 255, 255, 0.06)"
      : "transparent",
    color: state.isSelected ? "#34d399" : "#e2e8f0",
    borderRadius: "6px",
    fontSize: "0.85rem",
    cursor: "pointer",
  }),
  singleValue: (base) => ({
    ...base,
    color: "#f1f5f9",
    fontSize: "0.875rem",
  }),
  input: (base) => ({
    ...base,
    color: "#f1f5f9",
  }),
  placeholder: (base) => ({
    ...base,
    color: "#64748b",
    fontSize: "0.85rem",
  }),
  clearIndicator: (base) => ({
    ...base,
    color: "#94a3b8",
    "&:hover": { color: "#f87171" },
  }),
  dropdownIndicator: (base) => ({
    ...base,
    color: "#94a3b8",
    "&:hover": { color: "#e2e8f0" },
  }),
};

export function PageHeader({ icon, title, subtitle, right }) {
  return (
    <div className="vault-card rounded-2xl p-5 mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="flex items-center gap-3.5">
        {icon && (
          <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 flex items-center justify-center shrink-0">
            {icon}
          </div>
        )}
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {right && <div className="flex items-center gap-3 shrink-0">{right}</div>}
    </div>
  );
}

export function FilterPanel({ total, onReset, children }) {
  return (
    <div className="vault-card rounded-2xl p-5 mb-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-white/[0.07]">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="font-display text-sm font-semibold text-slate-200 uppercase tracking-wider">
            Filters
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-mono-code bg-white/[0.06] text-slate-300 border border-white/[0.08]">
            {total ?? 0} available
          </span>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-white/[0.05] hover:bg-rose-500/15 text-slate-300 hover:text-rose-300 border border-white/[0.08] hover:border-rose-500/30 transition-colors"
        >
          <IconFilterOff size={14} />
          Reset Filters
        </button>
      </div>
      {children}
    </div>
  );
}

export function CartActionButton({ inCart, onClick, disabled }) {
  if (inCart) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/[0.05] text-slate-400 border border-white/[0.08]">
        <IconCheck size={14} className="text-emerald-400" />
        In Cart
      </span>
    );
  }
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-all shadow-sm hover:shadow-[0_0_14px_rgba(16,185,129,0.4)] disabled:opacity-50"
    >
      <IconShoppingCart size={14} />
      Add
    </button>
  );
}

export function BulkSelectBar({ count, onAdd, onClear, loading }) {
  return (
    <Affix
      position={{ bottom: rem(20), left: 0, right: 0 }}
      zIndex={199}
      style={{
        pointerEvents: "none",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <Transition transition="slide-up" mounted={count > 0}>
        {(transitionStyles) => (
          <Paper
            style={{ ...transitionStyles, pointerEvents: "auto" }}
            shadow="xl"
            p="sm"
            radius="xl"
            className="vault-card-accent"
          >
            <Group>
              <Text size="sm" weight={600} color="white">
                {count} {count === 1 ? "item" : "items"} selected
              </Text>
              <Button
                color="teal"
                size="sm"
                radius="md"
                leftIcon={<IconShoppingCart size={16} />}
                onClick={onAdd}
                loading={loading}
              >
                Add to Cart
              </Button>
              <ActionIcon
                size="lg"
                color="gray"
                variant="subtle"
                onClick={onClear}
                aria-label="Clear selection"
              >
                <IconX size={16} />
              </ActionIcon>
            </Group>
          </Paper>
        )}
      </Transition>
    </Affix>
  );
}

