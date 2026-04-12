import { Link } from 'react-router-dom';

export function TopNav() {
  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav className="fixed top-0 w-full z-50 bg-zinc-950/30 backdrop-blur-xl border-b border-outline-variant/10 flex justify-between items-center px-8 py-4 max-w-full transition-all duration-300">
      <Link to="/" className="text-xl font-black tracking-tighter text-white uppercase hover:text-primary transition-colors duration-300">
        SocratiqAI
      </Link>
      <div className="hidden md:flex items-center gap-8">
        <a 
          onClick={(e) => scrollToSection(e, 'how-it-works')}
          href="#how-it-works" 
          className="font-sans tracking-tight text-sm font-medium text-white border-b-2 border-white transition-colors duration-300 pb-1 hover:text-primary"
        >
          How it Works
        </a>
        <a 
          onClick={(e) => scrollToSection(e, 'features')}
          href="#features" 
          className="font-sans tracking-tight text-sm font-medium text-zinc-400 hover:text-white transition-colors duration-300 pb-1"
        >
          Features
        </a>
        <a 
          onClick={(e) => scrollToSection(e, 'demo')}
          href="#demo" 
          className="font-sans tracking-tight text-sm font-medium text-zinc-400 hover:text-white transition-colors duration-300 pb-1"
        >
          Demo
        </a>
        <a 
          onClick={(e) => scrollToSection(e, 'why')}
          href="#why" 
          className="font-sans tracking-tight text-sm font-medium text-zinc-400 hover:text-white transition-colors duration-300 pb-1"
        >
          Why SocratiqAI
        </a>
        <a 
          onClick={(e) => scrollToSection(e, 'pricing')}
          href="#pricing" 
          className="font-sans tracking-tight text-sm font-medium text-zinc-400 hover:text-white transition-colors duration-300 pb-1"
        >
          Pricing
        </a>
      </div>
      <Link 
        to="/register" 
        className="primary-gradient text-black font-medium text-sm px-5 py-2 rounded-lg transition-all duration-200 hover:shadow-lg shadow-primary/25 active:scale-95"
      >
        Get Started
      </Link>
    </nav>
  );
}
