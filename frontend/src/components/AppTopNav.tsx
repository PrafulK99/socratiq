import { Link } from 'react-router-dom';

export function AppTopNav() {
  return (
    <nav className="fixed top-0 w-full border-b border-white/5 bg-black/60 backdrop-blur-2xl flex justify-between items-center px-8 py-4 z-50">
      <div className="flex items-center gap-12">
        <Link to="/student" className="text-xl font-black tracking-tighter text-white uppercase font-sans hover:text-primary transition-colors">
          SocraticAI
        </Link>
        <div className="hidden md:flex items-center gap-8">
          <Link
            to="/student"
            className="text-white font-bold border-b-2 border-white pb-1 font-sans tracking-tight text-sm hover:text-primary transition-colors"
          >
            Dashboard
          </Link>
          <a
            href="#"
            className="text-neutral-400 font-medium hover:text-white transition-colors font-sans tracking-tight text-sm"
          >
            Library
          </a>
          <a
            href="#"
            className="text-neutral-400 font-medium hover:text-white transition-colors font-sans tracking-tight text-sm"
          >
            History
          </a>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="p-2.5 text-white hover:bg-white/10 transition-all duration-300 rounded-full active:opacity-80">
          <span className="material-symbols-outlined text-base" data-icon="notifications">
            notifications
          </span>
        </button>
        <button className="p-2.5 text-white hover:bg-white/10 transition-all duration-300 rounded-full active:opacity-80">
          <span className="material-symbols-outlined text-base" data-icon="settings">
            settings
          </span>
        </button>
        <div className="h-9 w-9 rounded-full overflow-hidden border border-white/20 ml-2">
          <img
            alt="User profile"
            className="w-full h-full object-cover"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDwjHSrglRLf-dDhVn8U21p4VTLJ-xWZ53t7ne63046LF5zKw-nVtwSl39vH_96LgRVTr5Bu3Ks9Z8U9fnZDn0R4upHICTKU_4CMkdzXcpTagJhS8wKGgbx3b39lKzcOOGrVGWGeodjU1XUpUa4qi9q8W4-3y9q6mfmYhCuJ6VVifp7D6JxnmXh0ImVuiyB8W6M6agBr6XxhvJ_sywp9jvL2yJ9rzXEg-TdP4bnRVX5OUEtuFybCcJ334_cbjgFXpvNcuAfyN2iNFk"
          />
        </div>
      </div>
    </nav>
  );
}
