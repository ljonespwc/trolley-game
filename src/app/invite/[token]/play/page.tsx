import { notFound, redirect } from "next/navigation";
import { AppShell } from "@/components/trolley/app-shell";
import { CombinedInvitedRound } from "@/components/trolley/combined-invited-round";
import { InvitedRoundReveal } from "@/components/trolley/invited-round-reveal";
import styles from "@/components/trolley/trolley.module.css";
import { getVerifiedUser } from "@/lib/auth/server";
import { loadInvitedPlay } from "@/lib/invitations/play";
export const metadata={title:"Private combined play",robots:{index:false,follow:false}};
export default async function InvitedPlayPage({params}:{params:Promise<{token:string}>}){const{token}=await params;const user=await getVerifiedUser();if(!user)redirect(`/sign-in?next=${encodeURIComponent(`/invite/${token}/play`)}`);const state=await loadInvitedPlay(token,user.id);if(state.kind==="unavailable")notFound();if(state.kind==="complete")redirect(`/pair/${state.invitationId}`);return <AppShell minimal statusLabel="Private Pair"><main className={styles.page}>{state.kind==="round"?<CombinedInvitedRound {...state}/>:<InvitedRoundReveal {...state}/>}</main></AppShell>}
