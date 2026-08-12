import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";

import { assertSameOrigin } from "@/lib/auth/server";
import { GUEST_COOKIE_NAME } from "@/lib/guest/credential";
import { resolveGuestCredential } from "@/lib/guest/data";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { createServiceClient } from "@/lib/supabase/service";

const draftSchema = z.object({
  presentationId: z.uuid(),
  provisionalOption: z.enum(["A", "B"]),
  draftSequence: z.int().positive(),
  draftVersion: z.string().min(1).max(64),
  idempotencyKey: z.uuid(),
});

type DraftResult =
  | {
      ok: true;
      data: {
        canonicalOption: "A" | "B";
        draftSequence: number;
        selectionChangeCount: number;
      };
    }
  | {
      ok: false;
      code: "INVALID_INPUT" | "SESSION_EXPIRED" | "ALREADY_LOCKED" | "STALE_DRAFT";
    };

export async function POST(request: Request) {
  await assertSameOrigin();
  const parsed = draftSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json<DraftResult>({ ok: false, code: "INVALID_INPUT" }, { status: 400 });

  const client = createServiceClient();
  const cookieStore = await cookies();
  const guest = await resolveGuestCredential(cookieStore.get(GUEST_COOKIE_NAME)?.value, client);
  if (!guest) return NextResponse.json<DraftResult>({ ok: false, code: "SESSION_EXPIRED" }, { status: 401 });

  try {
    await consumeRateLimit("answer_write", `${guest.id}:${parsed.data.presentationId}`, 300, 60 * 60, client);
  } catch {
    return NextResponse.json<DraftResult>({ ok: false, code: "INVALID_INPUT" }, { status: 429 });
  }

  const { data, error } = await client.rpc("update_direct_answer_draft", {
    p_guest_session_id: guest.id,
    p_presentation_id: parsed.data.presentationId,
    p_provisional_option: parsed.data.provisionalOption,
    p_draft_sequence: parsed.data.draftSequence,
    p_draft_version: parsed.data.draftVersion,
    p_idempotency_key: parsed.data.idempotencyKey,
  });
  if (error) {
    const code = error.message.includes("already locked") ? "ALREADY_LOCKED" : "INVALID_INPUT";
    return NextResponse.json<DraftResult>({ ok: false, code }, { status: code === "ALREADY_LOCKED" ? 409 : 400 });
  }
  const row = (data as Array<{
    canonical_option: "A" | "B";
    canonical_draft_sequence: number;
    selection_change_count: number;
    stale: boolean;
  }> | null)?.[0];
  if (!row) return NextResponse.json<DraftResult>({ ok: false, code: "INVALID_INPUT" }, { status: 400 });
  if (row.stale && row.canonical_draft_sequence !== parsed.data.draftSequence) {
    return NextResponse.json<DraftResult>({ ok: false, code: "STALE_DRAFT" }, { status: 409 });
  }
  return NextResponse.json<DraftResult>({
    ok: true,
    data: {
      canonicalOption: row.canonical_option,
      draftSequence: row.canonical_draft_sequence,
      selectionChangeCount: row.selection_change_count,
    },
  });
}
