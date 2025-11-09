export default function ReviewSection() {
  const reviews = [
    {
      name: 'Marie Dubois',
      review: 'Les meilleures pizzas de la ville ! Les ingrédients sont frais et le service est excellent. Je recommande vivement.',
      rating: 5,
    },
    {
      name: 'Jean Martin',
      review: 'Une atmosphère chaleureuse et des pizzas authentiques. Un véritable plaisir à chaque visite.',
      rating: 5,
    },
    {
      name: 'Sophie Leroy',
      review: 'Parfait pour un dîner en famille. Les pizzas sont délicieuses et les portions généreuses.',
      rating: 5,
    },
    {
      name: 'Pierre Moreau',
      review: 'Un restaurant exceptionnel avec une cuisine traditionnelle italienne. Les pizzas sont à tomber !',
      rating: 5,
    },
    {
      name: 'Claire Bernard',
      review: 'Service impeccable et pizzas faites maison. On sent la passion dans chaque bouchée.',
      rating: 5,
    },
    {
      name: 'Thomas Petit',
      review: 'Un vrai régal ! Les pizzas sont cuites au feu de bois et les ingrédients sont de qualité premium.',
      rating: 5,
    },
  ];

  return (
    <section id="reviews" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-custom-grey mb-4">
            Ce que disent nos <span className="text-accent-red">clients</span>
          </h2>
          <div className="w-20 h-1 bg-accent-yellow mx-auto mb-6" />
          <p className="text-lg text-custom-grey max-w-2xl mx-auto">
            Découvrez les avis de nos clients satisfaits qui partagent leur expérience chez La Bella Pizza.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.map((review, index) => (
            <div
              key={index}
              className="dashboard-card border-l-4 border-accent-red animate-fade-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="mb-4">
                <div className="flex text-accent-yellow text-xl mb-3">
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <span key={i}>★</span>
                  ))}
                </div>
                <p className="text-custom-grey leading-relaxed border-t border-custom-grey/20 pt-4">
                  "{review.review}"
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-custom-grey/20">
                <p className="font-semibold text-accent-red">{review.name}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

