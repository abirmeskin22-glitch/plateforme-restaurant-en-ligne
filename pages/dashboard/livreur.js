import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Navigation from '../../components/Navigation';
import { fetchWithAuth, formatDate, getStatusColor, getStatusLabel } from '../../lib/utils';
import { Package, CheckCircle, XCircle, MapPin, Truck, Clock, TrendingUp, DollarSign, Navigation as NavIcon } from 'lucide-react';

export default function LivreurDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, available, my_orders

  useEffect(() => {
    loadUser();
    loadOrders();
    const interval = setInterval(loadOrders, 10000); // Rafraîchir toutes les 10 secondes
    return () => clearInterval(interval);
  }, [filter]);

  const loadUser = async () => {
    try {
      const response = await fetchWithAuth('/api/auth/me');
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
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

  const acceptOrder = async (orderId) => {
    try {
      const response = await fetchWithAuth(`/api/orders/${orderId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'out_for_delivery' }),
      });

      if (response.ok) {
        loadOrders();
        alert('Commande acceptée !');
      } else {
        const data = await response.json();
        alert(data.error || 'Erreur lors de l\'acceptation');
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de l\'acceptation');
    }
  };

  const markAsDelivered = async (orderId) => {
    if (!confirm('Marquer cette commande comme livrée ?')) {
      return;
    }

    try {
      const response = await fetchWithAuth(`/api/orders/${orderId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'delivered' }),
      });

      if (response.ok) {
        loadOrders();
        alert('Commande marquée comme livrée !');
      } else {
        const data = await response.json();
        alert(data.error || 'Erreur');
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur');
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

  const availableOrders = orders.filter((order) => {
    const livreurId = order.livreurId?._id || order.livreurId;
    return order.status === 'ready' && !livreurId;
  });
  const myOrders = orders.filter((order) => {
    const livreurId = order.livreurId?._id || order.livreurId;
    return livreurId && livreurId.toString() === user._id.toString() && ['out_for_delivery'].includes(order.status);
  });
  const deliveredOrders = orders.filter((order) => {
    const livreurId = order.livreurId?._id || order.livreurId;
    return livreurId && livreurId.toString() === user._id.toString() && order.status === 'delivered';
  });
  const totalEarnings = deliveredOrders.reduce((sum, order) => sum + order.totalAmount * 0.1, 0); // 10% commission

  const displayedOrders = filter === 'available' ? availableOrders : filter === 'my_orders' ? myOrders : orders;

  return (
    <div className="dashboard-container">
      <Navigation />
      <div className="pt-24 pb-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="mb-8 animate-fade-in">
            <h1 className="text-4xl font-bold text-custom-grey mb-2">
              Dashboard Livreur 🚚
            </h1>
            <p className="text-gray-600">Bienvenue, {user?.name}</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="dashboard-stat">
              <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-xl mb-4 mx-auto">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
              <div className="dashboard-stat-value text-blue-600">{availableOrders.length}</div>
              <div className="dashboard-stat-label">Disponibles</div>
            </div>
            <div className="dashboard-stat">
              <div className="flex items-center justify-center w-12 h-12 bg-yellow-100 rounded-xl mb-4 mx-auto">
                <Truck className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="dashboard-stat-value text-yellow-600">{myOrders.length}</div>
              <div className="dashboard-stat-label">En Livraison</div>
            </div>
            <div className="dashboard-stat">
              <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-xl mb-4 mx-auto">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div className="dashboard-stat-value text-green-600">{deliveredOrders.length}</div>
              <div className="dashboard-stat-label">Livrées</div>
            </div>
            <div className="dashboard-stat">
              <div className="flex items-center justify-center w-12 h-12 bg-accent-red/10 rounded-xl mb-4 mx-auto">
                <DollarSign className="w-6 h-6 text-accent-red" />
              </div>
              <div className="dashboard-stat-value text-accent-red">{totalEarnings.toFixed(2)}€</div>
              <div className="dashboard-stat-label">Gains Totaux</div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="mb-6 flex flex-wrap gap-3">
            <button
              onClick={() => setFilter('all')}
              className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                filter === 'all'
                  ? 'bg-accent-red text-white shadow-lg scale-105'
                  : 'bg-white text-gray-700 hover:bg-gray-50 shadow-md'
              }`}
            >
              Toutes
            </button>
            <button
              onClick={() => setFilter('available')}
              className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center space-x-2 ${
                filter === 'available'
                  ? 'bg-accent-red text-white shadow-lg scale-105'
                  : 'bg-white text-gray-700 hover:bg-gray-50 shadow-md'
              }`}
            >
              <Package className="w-5 h-5" />
              <span>Disponibles ({availableOrders.length})</span>
            </button>
            <button
              onClick={() => setFilter('my_orders')}
              className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center space-x-2 ${
                filter === 'my_orders'
                  ? 'bg-accent-red text-white shadow-lg scale-105'
                  : 'bg-white text-gray-700 hover:bg-gray-50 shadow-md'
              }`}
            >
              <Truck className="w-5 h-5" />
              <span>Mes livraisons ({myOrders.length})</span>
            </button>
          </div>

          {/* Orders Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedOrders.length === 0 ? (
              <div className="col-span-full dashboard-card text-center py-12">
                <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 text-lg">Aucune commande disponible</p>
              </div>
            ) : (
              displayedOrders.map((order) => (
                <div key={order._id} className="dashboard-card animate-fade-in">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="font-bold text-lg mb-1">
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

                  <div className="mb-4 space-y-3">
                    <div className="flex items-start space-x-2 text-sm">
                      <MapPin className="w-4 h-4 text-accent-red mt-1 flex-shrink-0" />
                      <span className="text-gray-700">{order.deliveryAddress}</span>
                    </div>
                    <div className="text-sm">
                      <strong className="text-gray-900">Client:</strong> {order.clientId?.name}
                    </div>
                    <div className="text-sm">
                      <strong className="text-gray-900">Téléphone:</strong> {order.deliveryPhone}
                    </div>
                  </div>

                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <strong className="text-sm text-gray-700">Articles:</strong>
                    <ul className="text-sm mt-2 space-y-1">
                      {order.items.map((item, index) => (
                        <li key={index} className="flex justify-between">
                          <span>{item.name} x {item.quantity}</span>
                          <span className="font-semibold">{(item.price * item.quantity).toFixed(2)}€</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex justify-between items-center border-t pt-4">
                    <div>
                      <span className="font-bold text-lg text-accent-red">{order.totalAmount.toFixed(2)}€</span>
                      <p className="text-xs text-gray-500">Commission: {(order.totalAmount * 0.1).toFixed(2)}€</p>
                    </div>
                    <div className="flex space-x-2">
                      {order.status === 'ready' && !(order.livreurId?._id || order.livreurId) && (
                        <button
                          onClick={() => acceptOrder(order._id)}
                          className="btn-primary text-sm px-4 py-2 flex items-center space-x-1"
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span>Accepter</span>
                        </button>
                      )}
                      {((order.livreurId?._id && order.livreurId._id.toString() === user._id.toString()) || 
                        (order.livreurId && order.livreurId.toString() === user._id.toString())) && 
                        order.status === 'out_for_delivery' && (
                        <button
                          onClick={() => markAsDelivered(order._id)}
                          className="btn-primary text-sm px-4 py-2 flex items-center space-x-1"
                        >
                          <Package className="w-4 h-4" />
                          <span>Livrée</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
