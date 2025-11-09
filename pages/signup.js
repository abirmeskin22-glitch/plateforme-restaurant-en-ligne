import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Navigation from '../components/Navigation';
import { Mail, Lock, User, Phone, MapPin, Store, Truck, ArrowRight, ChefHat, CheckCircle } from 'lucide-react';

export default function Signup() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'client',
    phone: '',
    address: '',
    restaurantName: '',
    restaurantAddress: '',
    vehicleType: '',
    licenseNumber: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    if (formData.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...dataToSend } = formData;
      
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dataToSend),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de l\'inscription');
      }

      // Stocker le token
      if (typeof window !== 'undefined') {
        localStorage.setItem('token', data.token);
        document.cookie = `token=${data.token}; path=/; max-age=604800`;
      }

      // Rediriger selon le rôle
      if (data.user.role === 'client') {
        router.push('/dashboard/client');
      } else if (data.user.role === 'livreur') {
        router.push('/dashboard/livreur');
      } else if (data.user.role === 'restaurant') {
        router.push('/dashboard/restaurant');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'client':
        return <User className="w-5 h-5" />;
      case 'livreur':
        return <Truck className="w-5 h-5" />;
      case 'restaurant':
        return <Store className="w-5 h-5" />;
      default:
        return <User className="w-5 h-5" />;
    }
  };

  const getRoleDescription = (role) => {
    switch (role) {
      case 'client':
        return 'Commandez vos plats préférés';
      case 'livreur':
        return 'Livrez des commandes et gagnez de l\'argent';
      case 'restaurant':
        return 'Gérez votre restaurant et vos commandes';
      default:
        return '';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-light-white via-white to-light-white">
      <Navigation />
      <div className="pt-24 pb-12">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="text-center mb-8 animate-fade-in">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-primary rounded-2xl mb-4 shadow-lg">
                <ChefHat className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-4xl font-bold text-custom-grey mb-2">
                Créer un compte
              </h1>
              <p className="text-gray-600">
                Rejoignez notre communauté de restaurateurs et clients
              </p>
            </div>

            {/* Signup Card */}
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100 animate-scale-in">
              {error && (
                <div className="mb-6 bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-lg flex items-center space-x-2 animate-slide-in">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Role Selection */}
                <div className="form-group">
                  <label className="form-label">Je suis un</label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {['client', 'livreur', 'restaurant'].map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setFormData({ ...formData, role })}
                        className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                          formData.role === role
                            ? 'border-accent-red bg-red-50 shadow-md'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className={`flex items-center justify-center w-12 h-12 rounded-lg mb-2 ${
                          formData.role === role ? 'bg-accent-red text-white' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {getRoleIcon(role)}
                        </div>
                        <div className="font-semibold text-gray-900 capitalize">{role}</div>
                        <div className="text-xs text-gray-500 mt-1">{getRoleDescription(role)}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="form-group">
                    <label htmlFor="name" className="form-label flex items-center space-x-2">
                      <User className="w-5 h-5 text-accent-red" />
                      <span>Nom complet</span>
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="input-field"
                      placeholder="Jean Dupont"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="email" className="form-label flex items-center space-x-2">
                      <Mail className="w-5 h-5 text-accent-red" />
                      <span>Email</span>
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="input-field"
                      placeholder="votre@email.com"
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="form-group">
                    <label htmlFor="password" className="form-label flex items-center space-x-2">
                      <Lock className="w-5 h-5 text-accent-red" />
                      <span>Mot de passe</span>
                    </label>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      className="input-field"
                      placeholder="••••••••"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="confirmPassword" className="form-label flex items-center space-x-2">
                      <Lock className="w-5 h-5 text-accent-red" />
                      <span>Confirmer le mot de passe</span>
                    </label>
                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                      className="input-field"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                {/* Contact Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="form-group">
                    <label htmlFor="phone" className="form-label flex items-center space-x-2">
                      <Phone className="w-5 h-5 text-accent-red" />
                      <span>Téléphone</span>
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="01 23 45 67 89"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="address" className="form-label flex items-center space-x-2">
                      <MapPin className="w-5 h-5 text-accent-red" />
                      <span>Adresse</span>
                    </label>
                    <input
                      type="text"
                      id="address"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="123 Rue Example"
                    />
                  </div>
                </div>

                {/* Restaurant Specific Fields */}
                {formData.role === 'restaurant' && (
                  <div className="space-y-6 p-6 bg-red-50 rounded-xl border border-red-100 animate-fade-in">
                    <h3 className="font-semibold text-gray-900 flex items-center space-x-2">
                      <Store className="w-5 h-5 text-accent-red" />
                      <span>Informations du restaurant</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="form-group">
                        <label htmlFor="restaurantName" className="form-label">Nom du restaurant</label>
                        <input
                          type="text"
                          id="restaurantName"
                          name="restaurantName"
                          value={formData.restaurantName}
                          onChange={handleChange}
                          className="input-field"
                          placeholder="La Bella Pizza"
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="restaurantAddress" className="form-label">Adresse du restaurant</label>
                        <input
                          type="text"
                          id="restaurantAddress"
                          name="restaurantAddress"
                          value={formData.restaurantAddress}
                          onChange={handleChange}
                          className="input-field"
                          placeholder="123 Rue de la Pizza"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Delivery Specific Fields */}
                {formData.role === 'livreur' && (
                  <div className="space-y-6 p-6 bg-yellow-50 rounded-xl border border-yellow-100 animate-fade-in">
                    <h3 className="font-semibold text-gray-900 flex items-center space-x-2">
                      <Truck className="w-5 h-5 text-accent-yellow" />
                      <span>Informations de livraison</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="form-group">
                        <label htmlFor="vehicleType" className="form-label">Type de véhicule</label>
                        <input
                          type="text"
                          id="vehicleType"
                          name="vehicleType"
                          value={formData.vehicleType}
                          onChange={handleChange}
                          className="input-field"
                          placeholder="Vélo, Moto, Voiture"
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="licenseNumber" className="form-label">Numéro de permis</label>
                        <input
                          type="text"
                          id="licenseNumber"
                          name="licenseNumber"
                          value={formData.licenseNumber}
                          onChange={handleChange}
                          className="input-field"
                          placeholder="ABC123"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <div className="spinner w-5 h-5 border-2"></div>
                      <span>Inscription...</span>
                    </>
                  ) : (
                    <>
                      <span>Créer mon compte</span>
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <p className="text-center text-gray-600">
                  Déjà un compte ?{' '}
                  <Link href="/login" className="text-accent-red font-semibold hover:underline flex items-center justify-center space-x-1 inline-flex">
                    <span>Se connecter</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
