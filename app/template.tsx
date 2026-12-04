/**
 * Sivunvaihtoanimaatio: tumma verho pyyhkäisee ylös ja paljastaa uuden sivun.
 * Toteutettu CSS:llä, jotta se ei viivästytä ensimmäistä näkymää (toimii ennen JS:n latautumista).
 * Template luodaan uudelleen jokaisella navigoinnilla, joten animaatio toistuu.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div aria-hidden className="page-veil" />
      <div className="page-enter">{children}</div>
    </>
  );
}
