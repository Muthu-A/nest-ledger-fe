interface Props {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export default function AppCard({
  title,
  subtitle,
  action,
  children,
  className = "",
}: Props) {
  return (
    <div
      className={`
      rounded-3xl
      bg-white
      border
      border-gray-100
      shadow-sm
      hover:shadow-md
      transition-all
      duration-300
      p-6
      ${className}
      `}
    >
      {(title || subtitle || action) && (
        <div className="flex justify-between items-start mb-5">
          <div>
            {title && (
              <h3 className="text-lg font-bold text-slate-800">
                {title}
              </h3>
            )}

            {subtitle && (
              <p className="text-sm text-gray-500 mt-1">
                {subtitle}
              </p>
            )}
          </div>

          {action}
        </div>
      )}

      {children}
    </div>
  );
}