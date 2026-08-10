import Link from "next/link";
import { AppShell } from "@/components/trolley/app-shell";
import styles from "@/components/trolley/trolley.module.css";
export default function UnavailableInvitationPage() { return <AppShell hideNavigation><main className={styles.page}><section className={styles.centeredPanel}><h1>This challenge is unavailable.</h1><p>No private details were revealed.</p><Link href="/">Go to Trolley</Link></section></main></AppShell>; }
