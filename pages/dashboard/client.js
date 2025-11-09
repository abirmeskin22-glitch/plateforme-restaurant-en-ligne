import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Navigation from '../../components/Navigation';
import { fetchWithAuth, formatDate, getStatusColor, getStatusLabel } from '../../lib/utils';
import { ShoppingCart, Plus, Trash2, X, Package, Clock, CheckCircle, MapPin, Phone, ChefHat, TrendingUp, CreditCard } from 'lucide-react';

export default function ClientDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [showMenu, setShowMenu] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryPhone, setDeliveryPhone] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadUser();
    loadOrders();
    loadRestaurants();
  }, []);

  useEffect(() => {
    if (selectedRestaurant) {
      loadMenuItems(selectedRestaurant._id);
    }
  }, [selectedRestaurant]);

  const loadUser = async () => {
    try {
      const response = await fetchWithAuth('/api/auth/me');
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        setDeliveryAddress(data.user.address || '');
        setDeliveryPhone(data.user.phone || '');
      } else {
        router.push('/login');
      }
    } catch (error) {
      console.error('Erreur:', error);
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const loadOrders = async () => {
    try {
      const response = await fetchWithAuth('/api/orders');
      if (response.ok) {
        const data = await response.json();
        setOrders(data.orders);
      }
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const loadRestaurants = async () => {
    try {
      const response = await fetch('/api/restaurants');
      if (response.ok) {
        const data = await response.json();
        setRestaurants(data.restaurants);
      }
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const loadMenuItems = async (restaurantId) => {
    try {
      const response = await fetch(`/api/menu?restaurantId=${restaurantId}`);
      if (response.ok) {
        const data = await response.json();
        setMenuItems(data.menuItems);
      }
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const addToCart = (item) => {
    const existingItem = cart.find((i) => i.menuItemId === item._id);
    if (existingItem) {
      setCart(cart.map((i) => i.menuItemId === item._id ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      setCart([...cart, {
        menuItemId: item._id,
        name: item.name,
        price: item.price,
        quantity: 1,
      }]);
    }
  };

  const removeFromCart = (itemId) => {
    setCart(cart.filter((i) => i.menuItemId !== itemId));
  };

  const updateCartQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
    } else {
      setCart(cart.map((i) => i.menuItemId === itemId ? { ...i, quantity } : i));
    }
  };

  const handleOrder = async () => {
    if (!selectedRestaurant || cart.length === 0) {
      setError('Veuillez sélectionner un restaurant et ajouter des articles au panier');
      return;
    }

    if (!deliveryAddress || !deliveryPhone) {
      setError('Veuillez remplir l\'adresse de livraison et le téléphone');
      return;
    }

    try {
      const response = await fetchWithAuth('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          restaurantId: selectedRestaurant._id,
          items: cart,
          deliveryAddress,
          deliveryPhone,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setCart([]);
        setShowMenu(false);
        setSelectedRestaurant(null);
        setError('');
        loadOrders();
        alert('Commande créée avec succès !');
      } else {
        const data = await response.json();
        setError(data.error || 'Erreur lors de la création de la commande');
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError('Erreur lors de la création de la commande');
    }
  };

  const cancelOrder = async (orderId) => {
    if (!confirm('Êtes-vous sûr de vouloir annuler cette commande ?')) {
      return;
    }

    try {
      const response = await fetchWithAuth(`/api/orders/${orderId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'cancelled' }),
      });

      if (response.ok) {
        loadOrders();
      } else {
        const data = await response.json();
        alert(data.error || 'Erreur lors de l\'annulation');
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de l\'annulation');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-light-white via-white to-light-white flex items-center justify-center">
        <div className="text-center">
          <div className="spinner mx-auto mb-4"></div>
          <div className="text-xl text-gray-600">Chargement...</div>
        </div>
      </div>
    );
  }

  const totalCart = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const pendingOrders = orders.filter(o => ['pending', 'confirmed', 'preparing'].includes(o.status));
  const completedOrders = orders.filter(o => o.status === 'delivered');
  const totalSpent = orders.filter(o => o.status === 'delivered').reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="dashboard-container">
      <Navigation />
      <div className="pt-24 pb-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="mb-8 animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-4xl font-bold text-custom-grey mb-2">
                  Bonjour, {user?.name} 👋
                </h1>
                <p className="text-gray-600">Gérez vos commandes et découvrez de nouveaux restaurants</p>
              </div>
              <button
                onClick={() => setShowMenu(true)}
                className="btn-primary flex items-center space-x-2"
              >
                <Plus className="w-5 h-5" />
                <span>Nouvelle commande</span>
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="dashboard-stat">
              <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-xl mb-4 mx-auto">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
              <div className="dashboard-stat-value text-blue-600">{orders.length}</div>
              <div className="dashboard-stat-label">Total Commandes</div>
            </div>
            <div className="dashboard-stat">
              <div className="flex items-center justify-center w-12 h-12 bg-yellow-100 rounded-xl mb-4 mx-auto">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="dashboard-stat-value text-yellow-600">{pendingOrders.length}</div>
              <div className="dashboard-stat-label">En Cours</div>
            </div>
            <div className="dashboard-stat">
              <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-xl mb-4 mx-auto">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div className="dashboard-stat-value text-green-600">{completedOrders.length}</div>
              <div className="dashboard-stat-label">Livrées</div>
            </div>
            <div className="dashboard-stat">
              <div className="flex items-center justify-center w-12 h-12 bg-accent-red/10 rounded-xl mb-4 mx-auto">
                <CreditCard className="w-6 h-6 text-accent-red" />
              </div>
              <div className="dashboard-stat-value text-accent-red">{totalSpent.toFixed(2)}€</div>
              <div className="dashboard-stat-label">Total Dépensé</div>
            </div>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-lg flex items-center space-x-2 animate-slide-in">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* Menu Modal */}
          {showMenu && (
            <div className="modal-overlay" onClick={() => setShowMenu(false)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-custom-grey">Nouvelle commande</h2>
                    <button onClick={() => setShowMenu(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                      <X className="w-6 h-6" />
                    </button>
                  </div>

                  {!selectedRestaurant ? (
                    <div>
                      <h3 className="text-xl font-semibold mb-4 text-gray-700">Sélectionner un restaurant</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {restaurants.map((restaurant) => (
                          <div
                            key={restaurant._id}
                            onClick={() => setSelectedRestaurant(restaurant)}
                            className="dashboard-card cursor-pointer group"
                          >
                            <div className="flex items-center space-x-4">
                              <div className="flex items-center justify-center w-16 h-16 bg-gradient-primary rounded-xl group-hover:scale-110 transition-transform">
                                <ChefHat className="w-8 h-8 text-white" />
                              </div>
                              <div>
                                <h4 className="font-bold text-lg text-gray-900">{restaurant.restaurantName || restaurant.name}</h4>
                                <p className="text-gray-600 text-sm">{restaurant.restaurantAddress}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <button onClick={() => setSelectedRestaurant(null)} className="text-accent-red hover:underline mb-4 flex items-center space-x-1">
                        <span>← Retour aux restaurants</span>
                      </button>
                      <h3 className="text-xl font-semibold mb-4 text-gray-700">Menu - {selectedRestaurant.restaurantName}</h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 max-h-96 overflow-y-auto">
                        {menuItems.map((item) => (
                          <div key={item._id} className="dashboard-card">
                            <h4 className="font-bold text-lg mb-1">{item.name}</h4>
                            <p className="text-gray-600 text-sm mb-3">{item.description}</p>
                            <div className="flex justify-between items-center">
                              <span className="text-accent-red font-bold text-lg">{item.price}€</span>
                              <button
                                onClick={() => addToCart(item)}
                                className="btn-primary text-sm px-4 py-2"
                              >
                                Ajouter
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {cart.length > 0 && (
                        <div className="border-t pt-6 mt-6">
                          <h4 className="font-bold text-lg mb-4 flex items-center space-x-2">
                            <ShoppingCart className="w-5 h-5 text-accent-red" />
                            <span>Panier</span>
                          </h4>
                          <div className="space-y-3 mb-4">
                            {cart.map((item) => (
                              <div key={item.menuItemId} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                <div className="flex-1">
                                  <span className="font-semibold">{item.name}</span>
                                  <div className="flex items-center space-x-2 mt-1">
                                    <input
                                      type="number"
                                      min="1"
                                      value={item.quantity}
                                      onChange={(e) => updateCartQuantity(item.menuItemId, parseInt(e.target.value))}
                                      className="w-16 px-2 py-1 border rounded text-sm"
                                    />
                                    <span className="text-gray-600">x {item.price}€</span>
                                  </div>
                                </div>
                                <button onClick={() => removeFromCart(item.menuItemId)} className="text-red-600 hover:text-red-800 p-2">
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                          <div className="flex justify-between items-center p-4 bg-accent-red/10 rounded-lg mb-4">
                            <span className="font-bold text-lg">Total:</span>
                            <span className="font-bold text-xl text-accent-red">{totalCart.toFixed(2)}€</span>
                          </div>
                          
                          <div className="space-y-4">
                            <div>
                              <label className="form-label flex items-center space-x-2">
                                <MapPin className="w-5 h-5 text-accent-red" />
                                <span>Adresse de livraison</span>
                              </label>
                              <input
                                type="text"
                                placeholder="Adresse de livraison"
                                value={deliveryAddress}
                                onChange={(e) => setDeliveryAddress(e.target.value)}
                                className="input-field"
                              />
                            </div>
                            <div>
                              <label className="form-label flex items-center space-x-2">
                                <Phone className="w-5 h-5 text-accent-red" />
                                <span>Téléphone</span>
                              </label>
                              <input
                                type="tel"
                                placeholder="Téléphone"
                                value={deliveryPhone}
                                onChange={(e) => setDeliveryPhone(e.target.value)}
                                className="input-field"
                              />
                            </div>
                          </div>
                          
                          <button
                            onClick={handleOrder}
                            className="btn-primary w-full mt-6"
                          >
                            Passer la commande
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Orders List */}
          <div className="mt-8">
            <h2 className="text-2xl font-bold text-custom-grey mb-6">Mes commandes</h2>
            {orders.length === 0 ? (
              <div className="dashboard-card text-center py-12">
                <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 text-lg">Aucune commande pour le moment</p>
                <button onClick={() => setShowMenu(true)} className="btn-primary mt-4">
                  Passer votre première commande
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order._id} className="dashboard-card animate-fade-in">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-bold text-xl mb-1">
                          {order.restaurantId?.restaurantName || order.restaurantId?.name}
                        </h3>
                        <p className="text-gray-600 text-sm flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>{formatDate(order.createdAt)}</span>
                        </p>
                      </div>
                      <span className={`badge ${getStatusColor(order.status)}`}>
                        {getStatusLabel(order.status)}
                      </span>
                    </div>
                    
                    <div className="mb-4 space-y-2">
                      {order.items.map((item, index) => (
                        <div key={index} className="flex justify-between text-sm p-2 bg-gray-50 rounded">
                          <span>{item.name} x {item.quantity}</span>
                          <span className="font-semibold">{(item.price * item.quantity).toFixed(2)}€</span>
                        </div>
                      ))}
                    </div>
                    
                    <div className="flex justify-between items-center border-t pt-4">
                      <span className="font-bold text-lg">Total: {order.totalAmount.toFixed(2)}€</span>
                      {order.status === 'pending' && (
                        <button
                          onClick={() => cancelOrder(order._id)}
                          className="btn-outline text-sm px-4 py-2"
                        >
                          Annuler
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
