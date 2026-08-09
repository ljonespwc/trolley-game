"use server";

import { z } from "zod";

import { assertSameOrigin, getVerifiedUser } from "@/lib/auth/server";
import { sendPairResultReadyEmail } from "@/lib/email/result-ready";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { createServiceClient } from "@/lib/supabase/service";

type Result<T> = { ok:true;data:T } | { ok:false;code:"INVALID"|"UNAUTHORIZED"|"LOCKED"|"STALE" };
async function context(){ const user=await getVerifiedUser(); return user?{user,client:createServiceClient()}:null; }
const draftSchema=z.object({presentationId:z.uuid(),selfOption:z.enum(["A","B"]).nullable(),predictionOption:z.enum(["A","B"]).nullable(),confidence:z.enum(["sure","not_sure"]).nullable(),draftSequence:z.int().positive()});
export async function markInvitedVisibleAction(input:unknown):Promise<Result<{firstRenderedAt:string}>>{ await assertSameOrigin(); const parsed=z.object({presentationId:z.uuid()}).safeParse(input); const ctx=await context(); if(!parsed.success||!ctx)return{ok:false,code:ctx?"INVALID":"UNAUTHORIZED"}; const {data,error}=await ctx.client.rpc("mark_invited_round_visible",{p_presentation_id:parsed.data.presentationId,p_user_id:ctx.user.id}); return error||!data?{ok:false,code:"INVALID"}:{ok:true,data:{firstRenderedAt:data as string}}; }
export async function updateInvitedDraftAction(input:unknown):Promise<Result<{draftSequence:number}>>{ await assertSameOrigin(); const parsed=draftSchema.safeParse(input); const ctx=await context(); if(!parsed.success||!ctx)return{ok:false,code:ctx?"INVALID":"UNAUTHORIZED"}; try{await consumeRateLimit("answer_write",`${ctx.user.id}:${parsed.data.presentationId}`,300,60*60,ctx.client)}catch{return{ok:false,code:"INVALID"}} const {data,error}=await ctx.client.rpc("update_invited_round_draft",{p_presentation_id:parsed.data.presentationId,p_user_id:ctx.user.id,p_self_option:parsed.data.selfOption,p_prediction_option:parsed.data.predictionOption,p_confidence:parsed.data.confidence,p_draft_sequence:parsed.data.draftSequence}); if(error)return{ok:false,code:error.message.includes("locked")?"LOCKED":"INVALID"}; const row=(data as Array<{draft_sequence:number;stale:boolean}>|null)?.[0]; return !row?{ok:false,code:"INVALID"}:row.stale?{ok:false,code:"STALE"}:{ok:true,data:{draftSequence:row.draft_sequence}}; }
export async function lockInvitedRoundAction(input:unknown):Promise<Result<{completed:boolean;responseMs:number|null}>>{ await assertSameOrigin(); const parsed=z.object({presentationId:z.uuid(),selfOption:z.enum(["A","B"]).nullable(),predictionOption:z.enum(["A","B"]),confidence:z.enum(["sure","not_sure"]).nullable(),idempotencyKey:z.uuid()}).safeParse(input); const ctx=await context(); if(!parsed.success||!ctx)return{ok:false,code:ctx?"INVALID":"UNAUTHORIZED"}; try{await consumeRateLimit("answer_write",`${ctx.user.id}:${parsed.data.presentationId}`,300,60*60,ctx.client)}catch{return{ok:false,code:"INVALID"}} const {data,error}=await ctx.client.rpc("lock_invited_round",{p_presentation_id:parsed.data.presentationId,p_user_id:ctx.user.id,p_self_option:parsed.data.selfOption,p_prediction_option:parsed.data.predictionOption,p_confidence:parsed.data.confidence,p_idempotency_key:parsed.data.idempotencyKey}); if(error)return{ok:false,code:error.message.includes("locked")?"LOCKED":"INVALID"}; const row=(data as Array<{invitation_completed:boolean;response_ms:number|null}>|null)?.[0]; return row?{ok:true,data:{completed:row.invitation_completed,responseMs:row.response_ms}}:{ok:false,code:"INVALID"}; }
export async function acknowledgeInvitedRevealAction(input:unknown):Promise<Result<{completed:boolean}>>{
  await assertSameOrigin();
  const parsed=z.object({presentationId:z.uuid()}).safeParse(input);
  const ctx=await context();
  if(!parsed.success||!ctx)return{ok:false,code:ctx?"INVALID":"UNAUTHORIZED"};
  const {data,error}=await ctx.client.rpc("acknowledge_invited_reveal",{p_presentation_id:parsed.data.presentationId,p_user_id:ctx.user.id});
  if(error)return{ok:false,code:"INVALID"};
  if(data){
    const presentation=await ctx.client.from("invited_round_presentations").select("invitation_id").eq("id",parsed.data.presentationId).single();
    if(!presentation.data)return{ok:false,code:"INVALID"};
    const snapshot=await ctx.client.rpc("snapshot_pair_score",{p_invitation_id:presentation.data.invitation_id,p_user_id:ctx.user.id,p_calculation_version:"pair-score-v1"});
    if(snapshot.error)return{ok:false,code:"INVALID"};
    try { await sendPairResultReadyEmail(presentation.data.invitation_id); } catch { /* Completion and Pair access remain valid if notification transport fails. */ }
  }
  return{ok:true,data:{completed:Boolean(data)}};
}
