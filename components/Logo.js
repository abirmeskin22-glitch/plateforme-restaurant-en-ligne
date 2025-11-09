import Link from 'next/link';

export default function Logo() {
  return (
    <Link href="/" className="group cursor-pointer transition-all duration-300 hover:scale-105 block">
      <div className="bg-gradient-secondary px-6 py-3 rounded-xl relative shadow-md hover:shadow-lg transition-shadow">
        <div className="relative inline-block font-lilita text-2xl uppercase tracking-[0.2em]">
          {/* Back layer - shadow text */}
          <span 
            className="absolute text-black opacity-30" 
            style={{ left: '3px', bottom: '3px', zIndex: 0 }}
          >
            LA BELLA PIZZA
          </span>
          {/* Front layer - white text */}
          <span className="relative text-white z-10 drop-shadow-md">
            LA BELLA PIZZA
          </span>
        </div>
      </div>
    </Link>
  );
}
