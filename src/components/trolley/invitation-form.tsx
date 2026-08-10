"use client";

import { ArrowRight } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { EnvelopeSimple } from "@phosphor-icons/react/dist/csr/EnvelopeSimple";
import { LinkSimple } from "@phosphor-icons/react/dist/csr/LinkSimple";
import { ShieldCheck } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import { useState } from "react";

import { createInvitationAction } from "@/app/invite/actions";

import styles from "./trolley.module.css";

export function InvitationForm({ error, idempotencyKey, setSlug, token }: {
  error?: string;
  idempotencyKey: string;
  setSlug: string;
  token: string;
}) {
  const [channel, setChannel] = useState<"claimable_link" | "email">("claimable_link");
  const emailInvite = channel === "email";

  return (
    <form action={createInvitationAction} className={styles.invitationForm}>
      <input name="setSlug" type="hidden" value={setSlug} />
      <input name="token" type="hidden" value={token} />
      <input name="idempotencyKey" type="hidden" value={idempotencyKey} />

      <fieldset className={styles.invitationChannels}>
        <legend>How should we invite this person?</legend>
        <div>
          <label>
            <input checked={channel === "claimable_link"} name="channel" onChange={() => setChannel("claimable_link")} type="radio" value="claimable_link" />
            <LinkSimple aria-hidden="true" size={34} weight="duotone" />
            <span><strong>Private link</strong><small>Send it to one person yourself.</small></span>
          </label>
          <label>
            <input aria-label="Send by email" checked={emailInvite} name="channel" onChange={() => setChannel("email")} type="radio" value="email" />
            <EnvelopeSimple aria-hidden="true" size={34} weight="duotone" />
            <span><strong>Email invite</strong><small>We’ll send it to one person.</small></span>
          </label>
        </div>
      </fieldset>

      {emailInvite ? (
        <label className={styles.invitationField}>Their email
          <input autoComplete="email" maxLength={254} name="email" required type="email" />
          <span>This one-person invitation works only with this email address.</span>
        </label>
      ) : <input name="email" type="hidden" value="" />}

      <section className={styles.invitationConsent} aria-labelledby="visibility-title">
        <ShieldCheck aria-hidden="true" size={38} weight="duotone" />
        <div>
          <h3 id="visibility-title">What you’ll both see</h3>
          <p>After you both finish, you’ll each see the other’s ten choices, their prediction of you, the AI prediction, and your agreement count.</p>
          <label><input name="disclosure" required type="checkbox" value="accepted" /> I understand what we’ll both be able to see.</label>
        </div>
      </section>

      {!emailInvite && (
        <p className={styles.invitationLinkNote}><strong>This link is for one person.</strong> The first person to accept it gets the invitation. It expires in 7 days and can be revoked until claimed.</p>
      )}

      {error && <p className={styles.formError} role="alert">{error === "limit" ? "Invitation limit reached. Revoke or wait for an existing invitation." : "The invitation could not be created. Check the fields and try again."}</p>}

      <button className={styles.invitationSubmit} type="submit">
        {emailInvite ? "Send Email Invite" : "Create Private Link"}
        <ArrowRight aria-hidden="true" size={21} weight="bold" />
      </button>
    </form>
  );
}
