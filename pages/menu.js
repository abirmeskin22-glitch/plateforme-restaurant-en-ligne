import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import MenuItem from '../components/MenuItem';

export default function Menu() {
  const menuItems = [
    {
      name: 'Margherita',
      description: 'Tomate, mozzarella, basilic frais, huile d\'olive',
      price: 12,
      image: 'https://img.freepik.com/photos-gratuite/pizza-pepperoni-table_140725-5396.jpg',
      tag: 'Classique',
    },
    {
      name: 'Pepperoni',
      description: 'Tomate, mozzarella, pepperoni, origan',
      price: 14,
      image: 'https://img.freepik.com/photos-gratuite/pizza-pepperoni-table_140725-5396.jpg',
      tag: 'Populaire',
    },
    {
      name: 'Quattro Stagioni',
      description: 'Tomate, mozzarella, jambon, champignons, artichauts, olives',
      price: 16,
      image: 'https://img.freepik.com/photos-premium/pizza-fraichement-cuite-champignons-pepperoni-olives-du-basilic_715003-13553.jpg',
      tag: 'Gourmet',
    },
    {
      name: 'Napolitaine',
      description: 'Tomate, mozzarella, anchois, câpres, olives noires',
      price: 15,
      image: 'https://img.freepik.com/photos-gratuite/pizza-pepperoni-table_140725-5396.jpg',
      tag: 'Traditionnelle',
    },
    {
      name: 'Végétarienne',
      description: 'Tomate, mozzarella, poivrons, courgettes, aubergines, olives',
      price: 13,
      image: 'https://img.freepik.com/photos-premium/pizza-fraichement-cuite-champignons-pepperoni-olives-du-basilic_715003-13553.jpg',
      tag: 'Végétarien',
    },
    {
      name: 'Quattro Formaggi',
      description: 'Mozzarella, gorgonzola, parmesan, chèvre, crème fraîche',
      price: 17,
      image: 'https://img.freepik.com/photos-gratuite/pizza-pepperoni-table_140725-5396.jpg',
      tag: 'Gourmet',
    },
    {
      name: 'Hawaïenne',
      description: 'Tomate, mozzarella, jambon, ananas',
      price: 14,
      image: 'https://img.freepik.com/photos-premium/pizza-fraichement-cuite-champignons-pepperoni-olives-du-basilic_715003-13553.jpg',
      tag: 'Exotique',
    },
    {
      name: 'Diavola',
      description: 'Tomate, mozzarella, saucisse piquante, piments, origan',
      price: 15,
      image: 'https://img.freepik.com/photos-gratuite/pizza-pepperoni-table_140725-5396.jpg',
      tag: 'Épicé',
    },
  ];

  return (
    <div className="min-h-screen bg-light-white">
      <Navigation />
      
      <main className="pt-24 pb-12">
        {/* Header Section */}
        <section className="bg-gradient-to-r from-accent-red to-accent-red/80 text-white py-16">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-4">Notre Menu</h1>
            <div className="w-20 h-1 bg-accent-yellow mx-auto mb-6" />
            <p className="text-xl md:text-2xl max-w-2xl mx-auto">
              Découvrez nos délicieuses pizzas faites maison avec des ingrédients frais et de qualité
            </p>
          </div>
        </section>

        {/* Menu Items Grid */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {menuItems.map((item, index) => (
                <MenuItem key={index} item={item} />
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

