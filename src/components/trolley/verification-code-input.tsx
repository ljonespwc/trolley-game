"use client";

import { useRef, useState } from "react";
import type { ClipboardEvent, ChangeEvent, KeyboardEvent } from "react";

import styles from "./trolley.module.css";

export const VERIFICATION_CODE_LENGTH = 6;

export function distributeVerificationDigits(current: readonly string[], startIndex: number, rawValue: string) {
  const next = Array.from({ length: VERIFICATION_CODE_LENGTH }, (_, index) => current[index] ?? "");
  const incoming = rawValue.replace(/\D/g, "").slice(0, VERIFICATION_CODE_LENGTH - startIndex);
  for (const [offset, digit] of [...incoming].entries()) next[startIndex + offset] = digit;
  return next;
}

export function VerificationCodeInput() {
  const [digits, setDigits] = useState(() => Array<string>(VERIFICATION_CODE_LENGTH).fill(""));
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  function focusDigit(index: number) {
    const input = inputRefs.current[Math.max(0, Math.min(index, VERIFICATION_CODE_LENGTH - 1))];
    input?.focus();
    input?.select();
  }

  function updateFrom(index: number, rawValue: string) {
    const incoming = rawValue.replace(/\D/g, "");
    if (!incoming) {
      setDigits((current) => current.map((digit, digitIndex) => digitIndex === index ? "" : digit));
      return;
    }
    setDigits((current) => distributeVerificationDigits(current, index, incoming));
    focusDigit(Math.min(index + incoming.length, VERIFICATION_CODE_LENGTH - 1));
  }

  function handleChange(index: number, event: ChangeEvent<HTMLInputElement>) {
    updateFrom(index, event.currentTarget.value);
  }

  function handlePaste(index: number, event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData("text");
    if (!/\d/.test(pasted)) return;
    event.preventDefault();
    updateFrom(index, pasted);
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      event.preventDefault();
      setDigits((current) => current.map((digit, digitIndex) => digitIndex === index - 1 ? "" : digit));
      focusDigit(index - 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusDigit(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusDigit(index + 1);
    }
  }

  return (
    <fieldset className={styles.verificationCodeFieldset}>
      <legend>Verification code</legend>
      <div aria-label="Verification code" className={styles.verificationCodeGroup} role="group">
        {digits.map((digit, index) => (
          <input
            aria-label={`Digit ${index + 1} of ${VERIFICATION_CODE_LENGTH}`}
            autoComplete={index === 0 ? "one-time-code" : "off"}
            className={styles.verificationCodeDigit}
            inputMode="numeric"
            key={index}
            maxLength={index === 0 ? VERIFICATION_CODE_LENGTH : 1}
            onChange={(event) => handleChange(index, event)}
            onFocus={(event) => event.currentTarget.select()}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={(event) => handlePaste(index, event)}
            pattern="[0-9]"
            ref={(input) => { inputRefs.current[index] = input; }}
            required
            type="text"
            value={digit}
          />
        ))}
      </div>
      <input name="code" type="hidden" value={digits.join("")} />
    </fieldset>
  );
}
