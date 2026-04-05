/**
 * LoadingSpinner — AI-themed loading animation.
 */
export default function LoadingSpinner({ size = 'md' }) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
  };

  return (
    <div className="flex items-center justify-center" role="status" aria-label="Loading">
      <div className={`relative ${sizeClasses[size]}`}>
        {/* Outer ring */}
        <div className="absolute inset-0 rounded-full border-2 border-beige-200"></div>
        {/* Spinning ring */}
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-beige-500 animate-spin"></div>
        {/* Inner glow */}
        <div className="absolute inset-2 rounded-full bg-beige-100 animate-pulse-slow flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-beige-400"></div>
        </div>
      </div>
    </div>
  );
}
