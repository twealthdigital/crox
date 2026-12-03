import { useEffect, useState } from "react";

export function useFitScale(contentHeight: number, reserved: number) {
  const calc = () => Math.min(1, (window.innerHeight - reserved) / contentHeight);
  const [scale, setScale] = useState(calc);

  useEffect(() => {
    const onResize = () => setScale(calc());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return scale;
}
