const LoadingSkeleton = ({ lines = 3, cardHeight = 180 }) => (
  <section className="skeleton-shell glass-card" aria-live="polite" aria-busy="true">
    <div className="skeleton-title shimmer" />
    <div className="skeleton-grid">
      {Array.from({ length: lines }).map((_, index) => (
        <div
          key={`line-${index + 1}`}
          className="skeleton-line shimmer"
          style={{ height: index === 0 ? cardHeight : 18 }}
        />
      ))}
    </div>
  </section>
);

export default LoadingSkeleton;
