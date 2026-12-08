/**
 * Row under the top header: a short description on the left, page actions on the right.
 * (The page title itself is shown once, in the top Header.)
 */
export default function PageHeader({ description, children }) {
  if (!description && !children) return null;
  return (
    <div className="page-header">
      <p className="page-description">{description}</p>
      {children && <div className="page-actions">{children}</div>}
    </div>
  );
}
