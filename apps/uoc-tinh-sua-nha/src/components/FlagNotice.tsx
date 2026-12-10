export function FlagNotice({
  title,
  body,
  tone = "flag",
}: {
  title: string;
  body: string;
  tone?: "flag" | "warn";
}) {
  return (
    <aside className="flag" data-tone={tone}>
      <h2>{title}</h2>
      {body ? <p>{body}</p> : null}
    </aside>
  );
}
