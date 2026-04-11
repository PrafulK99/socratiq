export function MobileBottomNav() {
  return (
    <div className="md:hidden fixed bottom-6 left-6 right-6 bg-black/60 backdrop-blur-2xl px-8 py-5 flex justify-around items-center border border-white/10 rounded-3xl z-50 shadow-2xl">
      <button className="flex flex-col items-center gap-1.5 text-white">
        <span className="material-symbols-outlined text-base" data-icon="dashboard">
          dashboard
        </span>
        <span className="text-[9px] uppercase tracking-widest font-bold">Dash</span>
      </button>

      <button className="flex flex-col items-center gap-1.5 text-neutral-500">
        <span className="material-symbols-outlined text-base" data-icon="menu_book">
          menu_book
        </span>
        <span className="text-[9px] uppercase tracking-widest font-bold">Library</span>
      </button>

      <button className="flex flex-col items-center gap-1.5 text-neutral-500">
        <span className="material-symbols-outlined text-base" data-icon="history">
          history
        </span>
        <span className="text-[9px] uppercase tracking-widest font-bold">History</span>
      </button>

      <button className="flex flex-col items-center gap-1.5 text-neutral-500">
        <span className="material-symbols-outlined text-base" data-icon="person">
          person
        </span>
        <span className="text-[9px] uppercase tracking-widest font-bold">Profile</span>
      </button>
    </div>
  );
}
