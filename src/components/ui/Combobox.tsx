import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { ComboboxOption } from '@/data/educationOptions';
import { MaterialIcon } from './MaterialIcon';

export interface ComboboxProps {
  id: string;
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
  options: readonly ComboboxOption[];
  placeholder?: string;
  customOptionLabel?: string;
  customInputLabel?: string;
  customInputPlaceholder?: string;
  optionalLabel?: string;
  helperText?: string;
  errorText?: string;
  required?: boolean;
  surface?: 'default' | 'low';
  className?: string;
}

const CUSTOM_SENTINEL = '__CUSTOM__';

export function Combobox({
  id,
  label,
  value,
  onChange,
  options,
  placeholder = 'Search or select an option...',
  customOptionLabel = 'Other / Not Listed',
  customInputLabel = 'Enter manually',
  customInputPlaceholder = 'Type your entry here...',
  optionalLabel,
  helperText,
  errorText,
  required = false,
  surface = 'default',
  className = '',
}: ComboboxProps) {
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const customInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const matchedOption = useMemo(
    () =>
      options.find(
        (opt) => opt.value.toLowerCase() === value.trim().toLowerCase()
      ) ?? null,
    [options, value]
  );

  // If the stored value is non-empty and not in the preset list, treat it as custom/manual entry
  const hasExternalCustomValue = Boolean(value.trim()) && !matchedOption;

  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [customMode, setCustomMode] = useState(hasExternalCustomValue);
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  useEffect(() => {
    if (matchedOption) {
      setCustomMode(false);
    } else if (hasExternalCustomValue) {
      setCustomMode(true);
    }
  }, [matchedOption, hasExternalCustomValue]);

  const filteredOptions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return [...options];
    return options.filter((opt) => {
      const hay = [opt.label, opt.value, opt.group ?? '', ...(opt.keywords ?? [])]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [options, searchTerm]);

  // Combined list includes preset matches plus the pinned "Other" option at the bottom
  const interactiveItems = useMemo(
    () => [
      ...filteredOptions.map((opt) => ({
        kind: 'option' as const,
        value: opt.value,
        label: opt.label,
        group: opt.group,
      })),
      {
        kind: 'custom' as const,
        value: CUSTOM_SENTINEL,
        label: customOptionLabel,
        group: undefined,
      },
    ],
    [filteredOptions, customOptionLabel]
  );

  useEffect(() => {
    if (highlightedIndex >= interactiveItems.length) {
      setHighlightedIndex(Math.max(0, interactiveItems.length - 1));
    }
  }, [highlightedIndex, interactiveItems.length]);

  // Close on outside pointer click
  useEffect(() => {
    if (!isOpen) return;
    function handleOutsideClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen]);

  // Scroll highlighted option into view
  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(
      `[data-option-index="${highlightedIndex}"]`
    );
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [highlightedIndex, isOpen]);

  const bgClass =
    surface === 'low' ? 'bg-light-surface-container-low' : 'bg-light-surface-container-lowest';

  const displayInputValue = isOpen
    ? searchTerm
    : customMode
      ? customOptionLabel
      : matchedOption?.label ?? value;

  function selectPreset(val: string) {
    setCustomMode(false);
    onChange(val);
    setSearchTerm('');
    setIsOpen(false);
  }

  function selectCustomOption() {
    setCustomMode(true);
    if (matchedOption) {
      onChange('');
    }
    setSearchTerm('');
    setIsOpen(false);
    setTimeout(() => customInputRef.current?.focus(), 0);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setHighlightedIndex(0);
      } else {
        setHighlightedIndex((prev) => (prev + 1) % interactiveItems.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setHighlightedIndex(Math.max(0, interactiveItems.length - 1));
      } else {
        setHighlightedIndex((prev) =>
          (prev - 1 + interactiveItems.length) % interactiveItems.length
        );
      }
    } else if (e.key === 'Enter' && isOpen) {
      e.preventDefault();
      const target = interactiveItems[highlightedIndex];
      if (target) {
        if (target.kind === 'custom') selectCustomOption();
        else selectPreset(target.value);
      }
    } else if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      setIsOpen(false);
      setSearchTerm('');
    }
  }

  // Track group headers inside filtered results
  let lastRenderedGroup: string | undefined;

  return (
    <div ref={containerRef} className={`flex flex-col gap-1.5 w-full min-w-0 ${className}`.trim()}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="font-label text-label-md text-brand-navy">
          {label}
          {required && <span className="text-light-error ml-0.5">*</span>}
        </label>
        {optionalLabel && (
          <span className="font-label text-label-sm text-light-on-surface-variant">
            {optionalLabel}
          </span>
        )}
      </div>

      <div className="relative min-w-0">
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            isOpen ? `${listboxId}-opt-${highlightedIndex}` : undefined
          }
          placeholder={
            isOpen && value && !customMode ? (matchedOption?.label ?? value) : placeholder
          }
          value={displayInputValue}
          onFocus={() => {
            setIsOpen(true);
            setSearchTerm('');
            setHighlightedIndex(0);
          }}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            if (!isOpen) setIsOpen(true);
            setHighlightedIndex(0);
          }}
          onKeyDown={handleKeyDown}
          className={`w-full min-w-0 rounded-DEFAULT border transition-colors ${
            errorText ? 'border-light-error' : 'border-light-outline-variant'
          } ${bgClass} pl-gutter-md pr-16 py-2.5 font-body text-body-md text-brand-navy placeholder:text-light-on-surface-variant focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:ring-2 focus:ring-primary-90 focus:outline-none`}
        />

        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
          {(value.trim() || customMode) && (
            <button
              type="button"
              aria-label={`Clear ${label}`}
              onClick={() => {
                setCustomMode(false);
                setSearchTerm('');
                onChange('');
                setIsOpen(true);
                inputRef.current?.focus();
              }}
              className="p-1 rounded-sm text-light-on-surface-variant hover:text-brand-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet"
            >
              <MaterialIcon name="close" className="text-label-md" />
            </button>
          )}
          <button
            type="button"
            aria-label={isOpen ? `Close ${label} options` : `Open ${label} options`}
            aria-expanded={isOpen}
            onClick={() => {
              const next = !isOpen;
              setIsOpen(next);
              if (next) {
                setSearchTerm('');
                setHighlightedIndex(0);
                inputRef.current?.focus();
              }
            }}
            className="p-1 rounded-sm text-light-on-surface-variant hover:text-brand-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet"
          >
            <MaterialIcon
              name={isOpen ? 'expand_less' : 'expand_more'}
              className="text-title-md"
            />
          </button>
        </div>

        {isOpen && (
          <ul
            ref={listRef}
            id={listboxId}
            role="listbox"
            aria-label={`${label} options`}
            className="absolute left-0 right-0 mt-1.5 z-40 max-h-60 overflow-y-auto rounded-lg border border-light-outline-variant bg-light-surface-container-lowest shadow-lg py-1"
          >
            {filteredOptions.length === 0 && (
              <li className="px-3 py-2 font-body text-body-sm text-light-on-surface-variant">
                No matching presets for &ldquo;{searchTerm}&rdquo;. Select{' '}
                <strong>{customOptionLabel}</strong> below to enter manually.
              </li>
            )}

            {interactiveItems.map((item, idx) => {
              const isHighlighted = idx === highlightedIndex;
              const isSelected =
                item.kind === 'custom'
                  ? customMode
                  : !customMode && item.value.toLowerCase() === value.trim().toLowerCase();

              const showGroupHeader =
                item.kind === 'option' && item.group && item.group !== lastRenderedGroup;
              if (item.kind === 'option' && item.group) {
                lastRenderedGroup = item.group;
              }

              return (
                <li key={`${item.kind}-${item.value}`} role="presentation">
                  {showGroupHeader && (
                    <div className="px-3 pt-2 pb-1 font-label text-label-sm text-light-on-surface-variant bg-light-surface-container-low/70 border-y border-light-outline-variant/40">
                      {item.group}
                    </div>
                  )}
                  <button
                    id={`${listboxId}-opt-${idx}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    data-option-index={idx}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      if (item.kind === 'custom') selectCustomOption();
                      else selectPreset(item.value);
                    }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between gap-2 font-body text-body-sm transition-colors ${
                      item.kind === 'custom'
                        ? 'border-t border-light-outline-variant mt-1 pt-2 font-label text-light-primary'
                        : 'text-brand-navy'
                    } ${isHighlighted ? 'bg-primary-95' : ''} ${
                      isSelected ? 'font-semibold text-light-primary' : ''
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {item.kind === 'custom' && (
                        <MaterialIcon name="edit" className="text-label-md shrink-0" />
                      )}
                      <span className="truncate">{item.label}</span>
                    </span>
                    {isSelected && (
                      <MaterialIcon name="check" className="text-label-md text-light-primary shrink-0" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Custom manual entry input when "Other / Not Listed" or existing manual value is active */}
      {customMode && (
        <div className="mt-1 p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1.5">
          <label
            htmlFor={`${id}-custom`}
            className="font-label text-label-sm text-brand-navy"
          >
            {customInputLabel}
          </label>
          <input
            ref={customInputRef}
            id={`${id}-custom`}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={customInputPlaceholder}
            className={`w-full min-w-0 rounded-DEFAULT border ${
              errorText ? 'border-light-error' : 'border-light-outline-variant'
            } bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-brand-navy placeholder:text-light-on-surface-variant focus:border-brand-violet focus-visible:ring-2 focus-visible:ring-brand-violet focus:outline-none`}
          />
        </div>
      )}

      {errorText ? (
        <p className="font-body text-body-sm text-light-error" role="alert">
          {errorText}
        </p>
      ) : (
        helperText && (
          <p className="font-body text-label-sm text-light-on-surface-variant">{helperText}</p>
        )
      )}
    </div>
  );
}
