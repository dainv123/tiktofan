export function Hairline({ double = false }: { double?: boolean }) {
  return <hr className={double ? "hairline double" : "hairline"} />;
}
