"use client";

import { Children, isValidElement, useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, ReactElement, ReactNode } from "react";
import { ChevronDown } from "lucide-react";

type OptionProps = { value?: string | number; disabled?: boolean; children?: ReactNode };
type SelectOption = { value: string; label: ReactNode; disabled: boolean };

export default function ThemedSelect({
  value,
  onValueChange,
  children,
  className = "",
  placeholder,
  id,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  disabled = false,
}: {
  value: string | number;
  onValueChange: (value: string) => void;
  children: ReactNode;
  className?: string;
  placeholder?: string;
  id?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  disabled?: boolean;
}) {
  const options: SelectOption[] = Children.toArray(children).flatMap((child) => {
    if (!isValidElement(child) || child.type !== "option") return [];
    const option = child as ReactElement<OptionProps>;
    const optionValue = option.props.value ?? (typeof option.props.children === "string" ? option.props.children : "");
    return [{ value: String(optionValue), label: option.props.children, disabled: Boolean(option.props.disabled) }];
  });
  const currentValue = String(value);
  const currentIndex = options.findIndex((option) => option.value === currentValue);
  const firstEnabledIndex = options.findIndex((option) => !option.disabled);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(currentIndex >= 0 ? currentIndex : Math.max(0, firstEnabledIndex));
  const rootRef = useRef<HTMLDivElement>(null);
  const reactId = useId();
  const listId = `${id ?? ariaLabel ?? "select"}-${reactId}`.replace(/[^a-z0-9_-]+/gi, "-").toLowerCase() + "-listbox";
  const selected = options.find((option) => option.value === currentValue);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function moveActive(direction: 1 | -1) {
    if (!options.length) return;
    let index = activeIndex;
    for (let count = 0; count < options.length; count += 1) {
      index = (index + direction + options.length) % options.length;
      if (!options[index].disabled) {
        setActiveIndex(index);
        return;
      }
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!options.length) return;
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      if (!open) {
        setActiveIndex(currentIndex >= 0 && !options[currentIndex].disabled ? currentIndex : Math.max(0, firstEnabledIndex));
        setOpen(true);
        return;
      }
      if (event.key === "Home") setActiveIndex(firstEnabledIndex);
      else if (event.key === "End") {
        let index = options.length - 1;
        while (index > 0 && options[index].disabled) index -= 1;
        setActiveIndex(index);
      }
      else moveActive(event.key === "ArrowDown" ? 1 : -1);
      return;
    }
    if ((event.key === "Enter" || event.key === " ") && open) {
      event.preventDefault();
      const option = options[activeIndex];
      if (option && !option.disabled) onValueChange(option.value);
      setOpen(false);
    }
  }

  return (
    <div className="cp-select" ref={rootRef}>
      <button
        id={id}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && activeIndex >= 0 ? `${listId}-option-${activeIndex}` : undefined}
        disabled={disabled}
        onClick={() => {
          setActiveIndex(currentIndex >= 0 && !options[currentIndex].disabled ? currentIndex : Math.max(0, firstEnabledIndex));
          setOpen((current) => !current);
        }}
        onKeyDown={handleKeyDown}
        className={`cp-select-trigger ${className}`}
      >
        <span className={!selected ? "cp-select-placeholder" : ""}>{selected?.label ?? placeholder}</span>
        <ChevronDown aria-hidden="true" size={16} className={open ? "is-open" : ""} />
      </button>
      {open && (
        <div id={listId} role="listbox" aria-label={ariaLabel} className="cp-select-menu">
          {options.map((option, index) => (
            <div
              id={`${listId}-option-${index}`}
              key={`${option.value}-${index}`}
              role="option"
              tabIndex={-1}
              aria-selected={option.value === currentValue}
              aria-disabled={option.disabled || undefined}
              onMouseEnter={() => !option.disabled && setActiveIndex(index)}
              onClick={() => { if (option.disabled) return; onValueChange(option.value); setOpen(false); }}
              className={`cp-select-option${option.value === currentValue ? " is-selected" : ""}${index === activeIndex ? " is-active" : ""}${option.disabled ? " is-disabled" : ""}`}
            >
              {option.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
