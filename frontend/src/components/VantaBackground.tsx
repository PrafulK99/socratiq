import { useEffect, useRef } from "react";
import * as THREE from "three";

const VantaBackground = () => {
  const vantaRef = useRef<HTMLDivElement>(null);
  const vantaEffect = useRef<any>(null);

  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      if (!vantaRef.current || vantaEffect.current) return;
      try {
        const mod = await import("vanta/dist/vanta.net.min.js");
        const NET = (mod as any).default;
        if (!isMounted || vantaEffect.current) return;
        
        if (typeof NET !== 'function') {
          console.error("NET export is not a function");
          return;
        }

        vantaEffect.current = NET({
          el: vantaRef.current,
          THREE,
          color: 0x808080,
          backgroundColor: 0x000000,
          points: 12,
          maxDistance: 25,
          spacing: 18,
        });
      } catch (error) {
        console.error("Error initializing Vanta NET:", error);
      }
    };

    init();

    return () => {
      isMounted = false;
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
