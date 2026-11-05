export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <section className="fh-auth">
      <div className="container">
        <div className="fh-card fh-auth-card mx-auto p-4 p-sm-5">
          <h1 className="h3 mb-1">{title}</h1>
          <p className="text-muted mb-4">{subtitle}</p>
          {children}
          {footer && (
            <p className="text-center text-muted mt-4 mb-0">{footer}</p>
          )}
        </div>
      </div>
    </section>
  );
}
