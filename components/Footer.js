import Logo from './Logo';
import { Facebook, Instagram, Twitter, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer id="contact" className="bg-gradient-to-br from-custom-grey to-gray-900 text-light-white py-12 shadow-2xl">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Logo and Description */}
          <div className="col-span-1 md:col-span-2">
            <Logo />
            <p className="mt-4 text-light-white/80 leading-relaxed">
              La Bella Pizza vous accueille pour une expérience culinaire authentique. 
              Des pizzas faites maison avec des ingrédients frais et de qualité.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xl font-bold mb-4 text-accent-yellow">Liens Rapides</h3>
            <ul className="space-y-2">
              <li>
                <a href="/" className="text-light-white/80 hover:text-accent-yellow transition-colors duration-200">
                  Accueil
                </a>
              </li>
              <li>
                <a href="/#story" className="text-light-white/80 hover:text-accent-yellow transition-colors duration-200">
                  Notre Histoire
                </a>
              </li>
              <li>
                <a href="/menu" className="text-light-white/80 hover:text-accent-yellow transition-colors duration-200">
                  Menu
                </a>
              </li>
              <li>
                <a href="/#reviews" className="text-light-white/80 hover:text-accent-yellow transition-colors duration-200">
                  Avis
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-xl font-bold mb-4 text-accent-yellow">Contact</h3>
            <ul className="space-y-3">
              <li className="flex items-center space-x-2 text-light-white/80">
                <MapPin className="w-5 h-5 text-accent-yellow" />
                <span>123 Rue de la Pizza, 75001 Paris</span>
              </li>
              <li className="flex items-center space-x-2 text-light-white/80">
                <Phone className="w-5 h-5 text-accent-yellow" />
                <span>01 23 45 67 89</span>
              </li>
              <li className="flex items-center space-x-2 text-light-white/80">
                <Mail className="w-5 h-5 text-accent-yellow" />
                <span>contact@labellapizza.fr</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Social Media */}
        <div className="border-t border-light-white/20 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex space-x-4 mb-4 md:mb-0">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-light-white/80 hover:text-accent-yellow transition-colors duration-200"
                aria-label="Facebook"
              >
                <Facebook className="w-6 h-6" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-light-white/80 hover:text-accent-yellow transition-colors duration-200"
                aria-label="Instagram"
              >
                <Instagram className="w-6 h-6" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-light-white/80 hover:text-accent-yellow transition-colors duration-200"
                aria-label="Twitter"
              >
                <Twitter className="w-6 h-6" />
              </a>
            </div>
            <p className="text-light-white/60 text-sm">
              © {new Date().getFullYear()} La Bella Pizza. Tous droits réservés.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

