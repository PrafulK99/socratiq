import { TopNav } from '../components/TopNav';
import { PrimaryButton } from '../components/PrimaryButton';
import { FeatureCard } from '../components/FeatureCard';
import { PricingCard } from '../components/PricingCard';

export function LandingPage() {
  return (
    <div className="bg-surface-container-lowest dark text-primary scroll-smooth">
      <TopNav />

      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center pt-20 px-6 sm:px-8 overflow-hidden bg-surface-container-lowest">
        {/* Animated Background Gradient */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-surface-variant/20 via-transparent to-transparent opacity-60"></div>

        {/* Main Content */}
        <div className="relative z-10 text-center max-w-5xl">
          <h1 className="text-6xl sm:text-7xl md:text-8xl font-black tracking-tighter leading-[0.9] text-primary mb-6 sm:mb-8">
            Train Your Thinking, <br />
            <span className="bg-gradient-to-r from-on-surface-variant to-secondary-fixed-dim bg-clip-text text-transparent">Not Just Answers</span>
          </h1>
          <p className="text-on-surface-variant text-lg sm:text-xl max-w-2xl mx-auto mb-10 sm:mb-12 font-medium tracking-tight leading-relaxed">
            Socratiq is an AI-powered thinking coach that guides you step-by-step through DSA and Aptitude.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
            <PrimaryButton to="/register" variant="primary">
              Start Learning
            </PrimaryButton>
            <PrimaryButton href="#demo" variant="secondary">
              See Demo
            </PrimaryButton>
          </div>
        </div>

        {/* Decorative Blurs */}
        <div className="absolute bottom-0 w-full max-w-6xl h-96 pointer-events-none">
          <div className="absolute -bottom-32 -right-20 w-96 h-96 bg-primary/5 blur-[120px] rounded-full"></div>
          <div className="absolute -top-32 -left-20 w-96 h-96 bg-white/5 blur-[120px] rounded-full"></div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 sm:py-32 px-6 sm:px-8 bg-surface">
        <div className="max-w-7xl mx-auto">
          <div className="mb-16 sm:mb-20">
            <span className="text-xs uppercase tracking-widest text-primary font-bold text-opacity-70">Process</span>
            <h2 className="text-5xl sm:text-6xl font-black tracking-tighter text-white mt-3 sm:mt-4">The Socratic Loop</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 sm:gap-16">
            {/* Step 1 */}
            <div className="relative group">
              <div className="text-7xl sm:text-8xl font-black text-surface-container-high/30 absolute -top-8 -left-2 z-0 group-hover:text-primary/20 transition-all duration-500">
                01
              </div>
              <div className="relative z-10 p-6 rounded-lg group-hover:bg-surface-bright/20 transition-all duration-300">
                <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-primary transition-colors duration-300">Ask a Question</h3>
                <p className="text-on-surface-variant leading-relaxed">
                  Submit any DSA or Aptitude problem. Socratiq doesn't just solve it; it begins a dialogue to understand your baseline.
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative group">
              <div className="text-7xl sm:text-8xl font-black text-surface-container-high/30 absolute -top-8 -left-2 z-0 group-hover:text-primary/20 transition-all duration-500">
                02
              </div>
              <div className="relative z-10 p-6 rounded-lg group-hover:bg-surface-bright/20 transition-all duration-300">
                <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-primary transition-colors duration-300">Learn by Thinking</h3>
                <p className="text-on-surface-variant leading-relaxed">
                  Instead of giving the solution, the AI provides strategic hints and asks probing questions that lead you to the breakthrough.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="relative group">
              <div className="text-7xl sm:text-8xl font-black text-surface-container-high/30 absolute -top-8 -left-2 z-0 group-hover:text-primary/20 transition-all duration-500">
                03
              </div>
              <div className="relative z-10 p-6 rounded-lg group-hover:bg-surface-bright/20 transition-all duration-300">
                <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-primary transition-colors duration-300">Improve Continuously</h3>
                <p className="text-on-surface-variant leading-relaxed">
                  Practice until mastery. Socratiq tracks your logical gaps and adapts future problems to strengthen your cognitive weaknesses.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section id="features" className="py-24 sm:py-32 px-6 sm:px-8 bg-surface-container-low">
        <div className="max-w-7xl mx-auto">
          <div className="mb-16 sm:mb-20">
            <h2 className="text-5xl sm:text-6xl font-black tracking-tighter text-white">Key Features</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard
              icon="psychology"
              title="Socratic AI Tutor"
              description="A specialized LLM trained to teach, not just calculate. Guided prompts for deep understanding."
            />
            <FeatureCard
              icon="trending_up"
              title="Adaptive Practice"
              description="Real-time difficulty adjustment based on how long you take to process specific hints."
            />
            <FeatureCard
              icon="insights"
              title="Progress Tracking"
              description="Visualize your thinking speed and logical accuracy across different topic domains."
            />
            <FeatureCard
              icon="lock_open"
              title="Assessment Unlock"
              description="Gain access to premium certifications only by proving mastery through thinking, not memorizing."
            />
          </div>
        </div>
      </section>

      {/* Demo Preview */}
      <section id="demo" className="py-24 sm:py-32 px-6 sm:px-8 bg-surface">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center gap-12 sm:gap-16">
            <div className="w-full md:w-1/2">
              <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-white mb-6 sm:mb-8">
                Experience real-time guided learning
              </h2>
              <p className="text-on-surface-variant text-lg mb-8 leading-relaxed">
                Watch how Socratiq breaks down a complex Dynamic Programming problem into manageable cognitive steps. It waits for you to connect the dots.
              </p>
              <div className="space-y-5">
                <div className="flex items-start gap-4 group">
                  <span className="material-symbols-outlined text-primary text-2xl flex-shrink-0 mt-1 group-hover:scale-110 transition-transform duration-300">check_circle</span>
                  <span className="font-medium text-white text-lg group-hover:text-primary transition-colors duration-300">Context-aware hint injection</span>
                </div>
                <div className="flex items-start gap-4 group">
                  <span className="material-symbols-outlined text-primary text-2xl flex-shrink-0 mt-1 group-hover:scale-110 transition-transform duration-300">check_circle</span>
                  <span className="font-medium text-white text-lg group-hover:text-primary transition-colors duration-300">Pattern recognition assistance</span>
                </div>
              </div>
            </div>

            <div className="w-full md:w-1/2 relative group">
              <div className="bg-surface-container-high rounded-2xl p-1 shadow-2xl border border-outline-variant/30 group-hover:border-primary/50 transition-all duration-300 overflow-hidden">
                <img
                  className="rounded-xl w-full grayscale group-hover:grayscale-0 transition-all duration-500 contrast-125"
                  alt="Modern code editor interface with dark theme, showing logic flow diagrams and syntax highlighted code in a minimalist setting"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBTip1Vl1dMsw9VjoHqIWrDT1HCU-YTRbqjXPU1OXm2CyXEj5Sp8lLbfp1AvEwBt0FoFuVQoY0JbR4rDOGmmhzBJSNy0k8aduM0-HD5bMpvlP7ffrbUGOqaQMMk2Th8_uMZU2eAf6avg7zCT2CONbUavAX0J3r3FmkIMmkm2dBo5wsAESEpgvtTNcmkIUQuKvEfz5thP9d9M2eZihTe3IBAReT2rRff1hMZ14oFpsn3DdlhNwTo4TT7XI-tpARyi_67GuM3ECEedmI"
                />
              </div>
              <div className="absolute -bottom-10 -left-8 bg-surface-bright/95 backdrop-blur-xl p-6 rounded-xl border border-white/20 max-w-xs shadow-2xl hover:shadow-primary/25 transition-all duration-300">
                <p className="text-xs font-bold uppercase tracking-widest text-primary mb-2">AI Hint</p>
                <p className="text-sm text-white italic leading-relaxed">
                  "Think about the sub-problems. If we know the answer for N-1, how does it affect N?"
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why SocraticAI */}
      <section id="why" className="py-24 sm:py-32 px-6 sm:px-8 bg-surface-container-low">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 sm:gap-24 items-center">
          <div>
            <h2 className="text-5xl sm:text-6xl font-black tracking-tighter text-white mb-12">The Digital Edge in Learning</h2>
            <div className="space-y-12">
              <div className="flex gap-6 group">
                <div className="flex-shrink-0 w-12 h-12 rounded-full border-2 border-primary/30 flex items-center justify-center text-primary group-hover:border-primary group-hover:bg-primary/10 transition-all duration-300">
                  <span className="material-symbols-outlined">auto_awesome</span>
                </div>
                <div>
                  <h4 className="text-xl font-bold text-white mb-2 group-hover:text-primary transition-colors duration-300">Guided Thinking over Direct Answers</h4>
                  <p className="text-on-surface-variant group-hover:text-on-surface transition-colors duration-300">
                    We don't give you the code. We give you the logic to build the code. You retain 4x more information through active retrieval.
                  </p>
                </div>
              </div>

              <div className="flex gap-6 group">
                <div className="flex-shrink-0 w-12 h-12 rounded-full border-2 border-primary/30 flex items-center justify-center text-primary group-hover:border-primary group-hover:bg-primary/10 transition-all duration-300">
                  <span className="material-symbols-outlined">bolt</span>
                </div>
                <div>
                  <h4 className="text-xl font-bold text-white mb-2 group-hover:text-primary transition-colors duration-300">Adaptive Difficulty</h4>
                  <p className="text-on-surface-variant group-hover:text-on-surface transition-colors duration-300">
                    The system scales with you. If you're solving too fast, Socratiq introduces edge cases. If you're stuck, it simplifies the mental model.
                  </p>
                </div>
              </div>

              <div className="flex gap-6 group">
                <div className="flex-shrink-0 w-12 h-12 rounded-full border-2 border-primary/30 flex items-center justify-center text-primary group-hover:border-primary group-hover:bg-primary/10 transition-all duration-300">
                  <span className="material-symbols-outlined">verified</span>
                </div>
                <div>
                  <h4 className="text-xl font-bold text-white mb-2 group-hover:text-primary transition-colors duration-300">Mastery-based Learning</h4>
                  <p className="text-on-surface-variant group-hover:text-on-surface transition-colors duration-300">
                    Progression is locked until you can explain the 'Why'. This ensures no logical gaps as you move to advanced topics.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-black/40 p-1 rounded-2xl border border-outline-variant/20 overflow-hidden group hover:border-primary/30 transition-all duration-300">
            <img
              className="rounded-xl w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              alt="Abstract digital representation of neural networks and data connections on a deep black background with shimmering silver light"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDeknbv4cZtKHlnMNSLK0Jkzc9CR2f0D9-s24sbQ1HgEY3NlTQXNnc6DYg17J9F_s0ctqUvOKgCQX9Wo2mINZ_G0NXWZpzZmWaM8j6ZhLfxUJbzOOt9lO9CuTMQWbpiMeafioraFPkNRUhILnWIU5AloKmehAPyXEqSgwAL91yytSnMDHyNrj70yTzS-Ojx0mwEiW-iec3Hym3Ge72wly_RQTj3gH9512-fngWKgh7Fcui_VhOmVqxAPyGPQM3R3-iVsc1wCpKU7IM"
            />
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 sm:py-32 px-6 sm:px-8 bg-surface">
        <div className="max-w-5xl mx-auto text-center mb-16 sm:mb-20">
          <h2 className="text-5xl sm:text-6xl font-black tracking-tighter text-white mb-6">Invest in Your Intelligence</h2>
          <p className="text-on-surface-variant text-lg">Choose the plan that fits your growth trajectory.</p>
        </div>

        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-6">
          <PricingCard
            title="Free"
            price={0}
            features={[
              { icon: 'check', text: 'Basic AI guidance' },
              { icon: 'check', text: '5 Problems per day' },
              { icon: 'check', text: 'Community support' },
            ]}
            buttonText="Get Started"
            buttonTo="/register"
          />

          <PricingCard
            title="Pro"
            price={29}
            features={[
              { icon: 'check', text: 'Thinking score analysis' },
              { icon: 'check', text: 'Weakness identification' },
              { icon: 'check', text: 'Advanced logic insights' },
              { icon: 'check', text: 'Unlimited problems' },
            ]}
            highlighted
            buttonText="Upgrade to Pro"
            buttonTo="/register"
          />
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 sm:py-32 px-6 sm:px-8 bg-surface-container-lowest relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-surface to-transparent opacity-40"></div>
        <div className="max-w-4xl mx-auto relative z-10 text-center">
          <h2 className="text-5xl sm:text-7xl font-black tracking-tighter text-white mb-6 sm:mb-8">Start Thinking Smarter Today</h2>
          <p className="text-on-surface-variant text-lg sm:text-xl mb-10 sm:mb-12 max-w-2xl mx-auto leading-relaxed">
            Join thousands of engineers and thinkers who have transformed their problem-solving approach with Socratiq.
          </p>
          <button className="primary-gradient text-black px-10 sm:px-12 py-4 sm:py-5 rounded-lg font-black text-lg sm:text-xl tracking-tight shadow-lg shadow-primary/30 hover:shadow-2xl hover:shadow-primary/50 hover:scale-105 active:scale-95 transition-all duration-200 inline-block">
            Try Socratiq Now
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black/80 backdrop-blur-sm py-12 px-6 sm:px-8 flex flex-col md:flex-row justify-between items-center gap-8 border-t border-outline-variant/10">
        <div className="flex flex-col items-center md:items-start gap-2">
          <div className="text-lg font-bold text-white uppercase tracking-tighter">SocraticAI</div>
          <p className="font-sans text-xs uppercase tracking-widest text-zinc-500 text-center md:text-left">© 2024 SocraticAI. The Digital Obsidian.</p>
        </div>
        <div className="flex gap-6 sm:gap-8 flex-wrap justify-center md:justify-end">
          <a className="font-sans text-xs uppercase tracking-widest text-zinc-600 hover:text-white hover:text-primary transition-colors duration-300" href="#">
            Twitter
          </a>
          <a className="font-sans text-xs uppercase tracking-widest text-zinc-600 hover:text-white hover:text-primary transition-colors duration-300" href="#">
            LinkedIn
          </a>
          <a className="font-sans text-xs uppercase tracking-widest text-zinc-600 hover:text-white hover:text-primary transition-colors duration-300" href="#">
            Privacy Policy
          </a>
          <a className="font-sans text-xs uppercase tracking-widest text-zinc-600 hover:text-white hover:text-primary transition-colors duration-300" href="#">
            Terms of Service
          </a>
        </div>
      </footer>
    </div>
  );
}
