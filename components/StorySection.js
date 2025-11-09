import Image from 'next/image';

export default function StorySection() {
  return (
    <section id="story" className="py-20 bg-light-white">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          {/* Text Content */}
          <div className="space-y-6">
            <h2 className="text-4xl md:text-5xl font-bold text-custom-grey mb-4">
              Notre <span className="text-accent-red">Histoire</span>
            </h2>
            <div className="w-20 h-1 bg-accent-yellow mb-6" />
            <p className="text-lg text-custom-grey leading-relaxed">
              Depuis plus de 30 ans, La Bella Pizza vous accueille dans une atmosphère chaleureuse et authentique. 
              Notre histoire commence avec une passion pour la cuisine italienne traditionnelle et un amour pour 
              les produits frais et locaux.
            </p>
            <p className="text-lg text-custom-grey leading-relaxed">
              Chaque pizza est préparée à la main par nos chefs expérimentés, en utilisant des recettes transmises 
              de génération en génération. Nous sélectionnons soigneusement nos ingrédients pour vous offrir une 
              expérience culinaire exceptionnelle.
            </p>
            <div className="pt-4">
              <a
                href="/menu"
                className="btn-primary inline-flex items-center space-x-2 group"
              >
                <span>Découvrir Notre Menu</span>
                <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </a>
            </div>
          </div>

          {/* Image Content */}
          <div className="relative group">
            <div className="relative overflow-hidden rounded-lg shadow-2xl">
              <Image
                src="https://img.freepik.com/photos-gratuite/ancien-chef-pizzeria-portrait-realiste-du-chef-au-travail-livrant-pizzas-fraiches-i_166373-6607.jpg"
                alt="Chef de la pizzeria"
                width={600}
                height={800}
                className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
              />
              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>
            {/* Decorative Border */}
            <div className="absolute -bottom-4 -right-4 w-full h-full border-4 border-accent-yellow rounded-lg -z-10 opacity-50" />
          </div>
        </div>
      </div>
    </section>
  );
}

