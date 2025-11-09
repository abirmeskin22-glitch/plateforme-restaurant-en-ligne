import Image from 'next/image';
import { ShoppingCart } from 'lucide-react';

export default function MenuItem({ item }) {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-105">
      {/* Image Container */}
      <div className="relative h-48 w-full overflow-hidden">
        <Image
          src={item.image}
          alt={item.name}
          fill
          className="object-cover transition-transform duration-500 hover:scale-110"
        />
        {item.tag && (
          <span className="absolute top-4 right-4 bg-accent-red text-white px-3 py-1 rounded-full text-sm font-semibold">
            {item.tag}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-6">
        <h3 className="text-2xl font-bold text-custom-grey mb-2">{item.name}</h3>
        <p className="text-custom-grey/70 mb-4 leading-relaxed">{item.description}</p>
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-accent-red">{item.price}€</span>
          <button className="bg-accent-red text-white px-6 py-2 rounded-lg font-semibold flex items-center space-x-2 transition-all duration-300 hover:bg-accent-red/90 hover:shadow-lg hover:-translate-y-1">
            <ShoppingCart className="w-5 h-5" />
            <span>Commander</span>
          </button>
        </div>
      </div>
    </div>
  );
}

