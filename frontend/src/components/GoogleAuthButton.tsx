type GoogleAuthButtonProps = {
  onClick: () => void;
  loading?: boolean;
  text?: string;
};

export function GoogleAuthButton({ onClick, loading, text = 'Continue with Google' }: GoogleAuthButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="w-full py-2 bg-white text-black rounded-lg flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
    >
      <svg className="w-4 h-4" viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.27 1.53 7.71 2.81l5.66-5.66C33.9 3.35 29.4 1.5 24 1.5 14.65 1.5 6.64 6.93 2.82 14.78l6.89 5.35C11.47 14.25 17.28 9.5 24 9.5z"/>
        <path fill="#4285F4" d="M46.5 24.5c0-1.64-.15-3.21-.43-4.72H24v9.14h12.7c-.55 2.96-2.22 5.48-4.74 7.18l7.26 5.62C43.9 38.05 46.5 31.88 46.5 24.5z"/>
        <path fill="#FBBC05" d="M9.71 28.13c-.6-1.8-.94-3.72-.94-5.63s.34-3.83.94-5.63l-6.89-5.35C1.19 15.44.5 19.37.5 23.5s.69 8.06 2.32 11.98l6.89-5.35z"/>
        <path fill="#34A853" d="M24 46.5c6.4 0 11.78-2.12 15.7-5.78l-7.26-5.62c-2.02 1.36-4.62 2.16-8.44 2.16-6.72 0-12.53-4.75-14.29-11.13l-6.89 5.35C6.64 41.07 14.65 46.5 24 46.5z"/>
      </svg>
      <span className="text-xs font-semibold">{loading ? 'Redirecting...' : text}</span>
    </button>
  );
}
