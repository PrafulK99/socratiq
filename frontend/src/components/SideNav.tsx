import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function SideNav() {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <aside className="fixed left-0 top-0 h-full w-72 border-r border-white/5 bg-neutral-950/20 backdrop-blur-md hidden lg:flex flex-col pt-24 pb-8 px-6 z-40">
      <div className="mb-10 px-4">
        <h3 className="text-xl font-bold text-white mb-1">Socratic Tutor</h3>
        <p className="font-sans uppercase tracking-[0.2em] text-[10px] text-neutral-500 font-semibold">Active Session</p>
      </div>

      <div className="flex-1 space-y-2">
        <div className="bg-white text-black rounded-2xl font-bold flex items-center gap-3 px-5 py-3.5 shadow-xl shadow-white/5">
          <span className="material-symbols-outlined text-base" data-icon="psychology">
            psychology
          </span>
          <span className="font-sans uppercase tracking-widest text-[11px]">Logic</span>
        </div>

        <a
          className="text-neutral-500 hover:text-white flex items-center gap-3 px-5 py-3.5 transition-all hover:bg-white/5 rounded-2xl group"
          href="#"
        >
          <span className="material-symbols-outlined text-base" data-icon="balance">
            balance
          </span>
          <span className="font-sans uppercase tracking-widest text-[11px]">Ethics</span>
        </a>

        <a
          className="text-neutral-500 hover:text-white flex items-center gap-3 px-5 py-3.5 transition-all hover:bg-white/5 rounded-2xl group"
          href="#"
        >
          <span className="material-symbols-outlined text-base" data-icon="architecture">
            architecture
          </span>
          <span className="font-sans uppercase tracking-widest text-[11px]">Physics</span>
        </a>

        <a
          className="text-neutral-500 hover:text-white flex items-center gap-3 px-5 py-3.5 transition-all hover:bg-white/5 rounded-2xl group"
          href="#"
        >
          <span className="material-symbols-outlined text-base" data-icon="auto_awesome">
            auto_awesome
          </span>
          <span className="font-sans uppercase tracking-widest text-[11px]">Metaphysics</span>
        </a>
      </div>

      <div className="mt-auto space-y-2">
        <button className="w-full bg-white text-black py-3.5 mb-6 font-bold rounded-2xl text-[11px] uppercase tracking-[0.15em] hover:bg-neutral-200 transition-all shadow-lg shadow-white/5">
          New Inquiry
        </button>

        <a
          className="text-neutral-500 hover:text-white flex items-center gap-3 px-5 py-3 transition-all rounded-2xl hover:bg-white/5"
          href="#"
        >
          <span className="material-symbols-outlined text-base" data-icon="help_outline">
            help_outline
          </span>
          <span className="font-sans uppercase tracking-widest text-[10px]">Help Center</span>
        </a>

        <button
          type="button"
          onClick={handleLogout}
          className="text-neutral-500 hover:text-white flex items-center gap-3 px-5 py-3 transition-all rounded-2xl hover:bg-white/5 w-full text-left"
        >
          <span className="material-symbols-outlined text-base" data-icon="logout">
            logout
          </span>
          <span className="font-sans uppercase tracking-widest text-[10px]">Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
