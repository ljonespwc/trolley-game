import styles from "./study-author.module.css";

type StudyAuthorProps = {
  variant: "home" | "story";
};

export function StudyAuthor({ variant }: Readonly<StudyAuthorProps>) {
  const copy = variant === "home"
    ? "A study by Lance Jones, creator of the Trolley Game."
    : "By Lance Jones.";

  return <div className={`${styles.author} ${styles[variant]}`}>{copy}</div>;
}
