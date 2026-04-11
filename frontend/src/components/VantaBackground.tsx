import { useEffect, useRef } from "react";

const VantaBackground = () => {
  const vantaRef = useRef<HTMLDivElement>(null);
  const vantaEffect = useRef<any>(null);

  useEffect(() => {
    const loadScripts = async () => {
      try {
        // Load THREE.js from unpkg
        const threeScript = document.createElement('script');
        threeScript.src = 'https://unpkg.com/three@0.160.0/build/three.min.js';
        threeScript.async = true;
        
        threeScript.onload = () => {
          console.log("THREE.js loaded successfully");
          
          // Load Vanta after THREE.js is ready
          const vantaScript = document.createElement('script');
          vantaScript.src = 'https://unpkg.com/vanta@0.5.24/dist/vanta.net.min.js';
          vantaScript.async = true;
          
          vantaScript.onload = () => {
            console.log("Vanta loaded, initializing effect...");
            
            // Small delay to ensure everything is ready
            setTimeout(() => {
              if ((window as any).VANTA && (window as any).VANTA.NET && vantaRef.current && !vantaEffect.current) {
                try {
                  vantaEffect.current = (window as any).VANTA.NET({
                    el: vantaRef.current,
                    THREE: (window as any).THREE,
                    color: 0x808080,
                    backgroundColor: 0x000000,
                    points: 12,
                    maxDistance: 25,
                    spacing: 18,
                  });
                  console.log("✓ Vanta NET effect initialized successfully!");
                } catch (err) {
                  console.error("Error initializing Vanta NET:", err);
                }
              }
            }, 100);
          };
          
          vantaScript.onerror = () => {
            console.error("Failed to load Vanta script from unpkg");
          };
          
          document.head.appendChild(vantaScript);
        };
        
        threeScript.onerror = () => {
          console.error("Failed to load THREE.js from unpkg");
        };
        
        document.head.appendChild(threeScript);
      } catch (error) {
        console.error("Script loading error:", error);
      }
    };

    loadScripts();

    return () => {
      if (vantaEffect.current) {
        try {
          vantaEffect.current.destroy();
          vantaEffect.current = null;
        } catch (error) {
          console.error("Error cleaning up Vanta:", error);
        }
      }
    };
  }, []);

  return (
    <div
      ref={vantaRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 0,
      }}
    />
  );
};

export default VantaBackground;
