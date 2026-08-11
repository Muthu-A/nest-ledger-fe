export default function Button({
  onClick,
  disabled,
  loading = false,
  text,
  style
}: {
  onClick: (e:any) => void;
  disabled?: boolean;
  loading?: boolean;
  text: string;
  style?:any
}) {
  return (
    <button
      type="button"
      className="button primary"
      onClick={onClick}
      disabled={disabled || loading}
      style={style}
    >
      {loading ? (
        <span className="button-loading">
          <span className="spinner" />
        </span>
      ) : (
        text
      )}
    </button>
  );
}