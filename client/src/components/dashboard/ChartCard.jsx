export default function ChartCard({ title, children }) {
  return (
    <section className="fh-card p-4 h-100">
      <h2 className="h6 mb-3">{title}</h2>
      {children}
    </section>
  );
}