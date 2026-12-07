import { useEffect, useRef, useState } from "react";

export default function ScrollReveal({
children,
delay = 0,
className = "",
}) {
const ref = useRef(null);
const [isVisible, setIsVisible] = useState(false);

useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
    ([entry]) => {
        if (entry.isIntersecting) {
        setIsVisible(true);
        observer.unobserve(el);
        }
    },
    { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
}, []);

return (
    <div
    ref={ref}
    style={{ transitionDelay: `${delay}ms` }}
    className={`transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
    } ${className}`}
    >
    {children}
    </div>
);
}