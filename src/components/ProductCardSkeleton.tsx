export default function ProductCardSkeleton() {
  return (
    <div className="product-card" style={{ pointerEvents: 'none' }}>
      <div className="skeleton skeleton-image" />
      <div className="product-card-body" style={{ gap: 10 }}>
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-text" style={{ width: '45%' }} />
        <div className="skeleton skeleton-text" style={{ width: '90%' }} />
        <div className="skeleton skeleton-text" style={{ width: '70%' }} />
      </div>
      <div className="product-card-footer">
        <div className="skeleton" style={{ height: 36, flex: 1, borderRadius: 8 }} />
        <div className="skeleton" style={{ height: 36, width: 70, borderRadius: 8 }} />
      </div>
    </div>
  );
}
