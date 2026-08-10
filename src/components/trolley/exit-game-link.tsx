"use client";

import Link from "next/link";
import { useRef } from "react";

import styles from "./trolley.module.css";

export function ExitGameLink() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        className={styles.exitGameLink}
        onClick={() => dialogRef.current?.showModal()}
        type="button"
      >
        Leave
      </button>
      <dialog aria-labelledby="exit-game-title" className={styles.exitGameDialog} ref={dialogRef}>
        <h2 id="exit-game-title">Leave this game?</h2>
        <p>Your progress is saved.</p>
        <div className={styles.exitGameActions}>
          <button
            autoFocus
            className={styles.secondaryAction}
            onClick={() => dialogRef.current?.close()}
            type="button"
          >
            Keep playing
          </button>
          <Link className={styles.exitGameConfirm} href="/">Leave game</Link>
        </div>
      </dialog>
    </>
  );
}
