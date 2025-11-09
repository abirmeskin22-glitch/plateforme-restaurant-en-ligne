import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Navigation from '../../components/Navigation';
import { fetchWithAuth, formatDate, getStatusColor, getStatusLabel } from '../../lib/utils';
import { Plus, Edit, Trash2, CheckCircle, XCircle, X, Store, Package, Clock, TrendingUp, DollarSign, Users, Menu as MenuIcon } from 'lucide-react';
import Image from 'next/image';

export default function RestaurantDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMenuForm, setShowMenuForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    image: '',
    tag: '',
    category: '',
    isAvailable: true,
  });

  useEffect(() => {
    loadUser();
    loadOrders();
    const interval = setInterval(() => {
      loadOrders();
    }, 10000);
    return () => clearInterval(interval);
  }, []);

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

  const loadMenuItems = async () => {
    if (!user) return;
    try {
      const response = await fetchWithAuth('/api/menu');
      if (response.ok) {
        const data = await response.json();
        const myItems = data.menuItems.filter(item => {
          const restaurantId = item.restaurantId?._id || item.restaurantId;
          return restaurantId && restaurantId.toString() === user._id.toString();
        });
        setMenuItems(myItems);
      }
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  useEffect(() => {
    if (user) {
      loadMenuItems();
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingItem ? `/api/menu/${editingItem._id}` : '/api/menu';
      const method = editingItem ? 'PATCH' : 'POST';
      
      const response = await fetchWithAuth(url, {
        method,
        body: JSON.stringify({
          ...formData,
          price: parseFloat(formData.price),
        }),
      });

      if (response.ok) {
        setShowMenuForm(false);
        setEditingItem(null);
        setFormData({
          name: '',
          description: '',
          price: '',
          image: '',
          tag: '',
          category: '',
          isAvailable: true,
        });
        loadMenuItems();
      } else {
        const data = await response.json();
        alert(data.error || 'Erreur');
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur');
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      description: item.description,
      price: item.price.toString(),
      image: item.image || '',
      tag: item.tag || '',
      category: item.category || '',
      isAvailable: item.isAvailable,
    });
    setShowMenuForm(true);
  };

  const handleDelete = async (itemId) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet article ?')) {
      return;
    }

    try {
      const response = await fetchWithAuth(`/api/menu/${itemId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        loadMenuItems();
      } else {
        const data = await response.json();
        alert(data.error || 'Erreur');
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur');
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      const response = await fetchWithAuth(`/api/orders/${orderId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        loadOrders();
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

  const pendingOrders = orders.filter((o) => ['pending', 'confirmed', 'preparing'].includes(o.status));
  const readyOrders = orders.filter((o) => o.status === 'ready');
  const totalRevenue = orders.filter((o) => o.status === 'delivered').reduce((sum, o) => sum + o.totalAmount, 0);
  const availableItems = menuItems.filter(item => item.isAvailable);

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
                  Dashboard Restaurant 🍕
                </h1>
                <p className="text-gray-600">{user?.restaurantName || user?.name}</p>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="dashboard-stat">
              <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-xl mb-4 mx-auto">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
              <div className="dashboard-stat-value text-blue-600">{pendingOrders.length}</div>
              <div className="dashboard-stat-label">En Attente</div>
            </div>
            <div className="dashboard-stat">
              <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-xl mb-4 mx-auto">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div className="dashboard-stat-value text-green-600">{readyOrders.length}</div>
              <div className="dashboard-stat-label">Prêtes</div>
            </div>
            <div className="dashboard-stat">
              <div className="flex items-center justify-center w-12 h-12 bg-accent-red/10 rounded-xl mb-4 mx-auto">
                <DollarSign className="w-6 h-6 text-accent-red" />
              </div>
              <div className="dashboard-stat-value text-accent-red">{totalRevenue.toFixed(2)}€</div>
              <div className="dashboard-stat-label">Revenus</div>
            </div>
            <div className="dashboard-stat">
              <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-xl mb-4 mx-auto">
                <MenuIcon className="w-6 h-6 text-purple-600" />
              </div>
              <div className="dashboard-stat-value text-purple-600">{availableItems.length}</div>
              <div className="dashboard-stat-label">Articles Disponibles</div>
            </div>
          </div>

          {/* Menu Management */}
          <div className="mb-12">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-custom-grey">Gestion du Menu</h2>
              <button
                onClick={() => {
                  setEditingItem(null);
                  setFormData({
                    name: '',
                    description: '',
                    price: '',
                    image: '',
                    tag: '',
                    category: '',
                    isAvailable: true,
                  });
                  setShowMenuForm(true);
                }}
                className="btn-primary flex items-center space-x-2"
              >
                <Plus className="w-5 h-5" />
                <span>Ajouter un article</span>
              </button>
            </div>

            {showMenuForm && (
              <div className="modal-overlay" onClick={() => setShowMenuForm(false)}>
                <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                  <div className="p-6">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-2xl font-bold">{editingItem ? 'Modifier' : 'Nouvel article'}</h3>
                      <button onClick={() => setShowMenuForm(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X className="w-6 h-6" />
                      </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="form-group">
                        <label className="form-label">Nom</label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          required
                          className="input-field"
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Description</label>
                        <textarea
                          name="description"
                          value={formData.description}
                          onChange={handleInputChange}
                          required
                          className="input-field"
                          rows="3"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="form-group">
                          <label className="form-label">Prix (€)</label>
                          <input
                            type="number"
                            name="price"
                            value={formData.price}
                            onChange={handleInputChange}
                            required
                            step="0.01"
                            min="0"
                            className="input-field"
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Tag</label>
                          <input
                            type="text"
                            name="tag"
                            value={formData.tag}
                            onChange={handleInputChange}
                            className="input-field"
                          />
                        </div>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Image URL</label>
                        <input
                          type="url"
                          name="image"
                          value={formData.image}
                          onChange={handleInputChange}
                          className="input-field"
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Catégorie</label>
                        <input
                          type="text"
                          name="category"
                          value={formData.category}
                          onChange={handleInputChange}
                          className="input-field"
                        />
                      </div>
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          name="isAvailable"
                          checked={formData.isAvailable}
                          onChange={handleInputChange}
                          className="mr-2 w-5 h-5"
                        />
                        <label>Disponible</label>
                      </div>
                      <button
                        type="submit"
                        className="btn-primary w-full"
                      >
                        {editingItem ? 'Modifier' : 'Ajouter'}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {menuItems.map((item) => (
                <div key={item._id} className="dashboard-card group">
                  {item.image && (
                    <div className="relative h-48 w-full rounded-xl overflow-hidden mb-4">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                  )}
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-lg">{item.name}</h3>
                      <span className="text-accent-red font-bold text-lg">{item.price}€</span>
                    </div>
                    <p className="text-gray-600 text-sm mb-3">{item.description}</p>
                    {item.tag && (
                      <span className="inline-block bg-accent-red text-white px-3 py-1 rounded-full text-xs mb-3">
                        {item.tag}
                      </span>
                    )}
                    <div className="flex justify-between items-center mt-4">
                      <span className={`badge ${item.isAvailable ? 'badge-success' : 'badge-danger'}`}>
                        {item.isAvailable ? 'Disponible' : 'Indisponible'}
                      </span>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(item)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item._id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Orders Management */}
          <div>
            <h2 className="text-2xl font-bold text-custom-grey mb-6">Commandes</h2>
            
            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-4">En attente ({pendingOrders.length})</h3>
              <div className="space-y-4">
                {pendingOrders.map((order) => (
                  <div key={order._id} className="dashboard-card animate-fade-in">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="font-bold text-lg">Commande #{order._id.toString().slice(-6)}</h4>
                        <p className="text-sm text-gray-600 flex items-center space-x-1 mt-1">
                          <Clock className="w-4 h-4" />
                          <span>{formatDate(order.createdAt)}</span>
                        </p>
                        <p className="text-sm mt-1"><strong>Client:</strong> {order.clientId?.name}</p>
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
                      <div className="flex space-x-2">
                        {order.status === 'pending' && (
                          <button
                            onClick={() => updateOrderStatus(order._id, 'confirmed')}
                            className="btn-primary text-sm px-4 py-2"
                          >
                            Confirmer
                          </button>
                        )}
                        {order.status === 'confirmed' && (
                          <button
                            onClick={() => updateOrderStatus(order._id, 'preparing')}
                            className="btn-primary text-sm px-4 py-2 bg-orange-600 hover:bg-orange-700"
                          >
                            En préparation
                          </button>
                        )}
                        {order.status === 'preparing' && (
                          <button
                            onClick={() => updateOrderStatus(order._id, 'ready')}
                            className="btn-primary text-sm px-4 py-2 bg-green-600 hover:bg-green-700 flex items-center space-x-1"
                          >
                            <CheckCircle className="w-4 h-4" />
                            <span>Prête</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-4">Prêtes pour livraison ({readyOrders.length})</h3>
              <div className="space-y-4">
                {readyOrders.map((order) => (
                  <div key={order._id} className="dashboard-card animate-fade-in">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-bold text-lg">Commande #{order._id.toString().slice(-6)}</h4>
                        <p className="text-sm text-gray-600 flex items-center space-x-1 mt-1">
                          <Clock className="w-4 h-4" />
                          <span>{formatDate(order.createdAt)}</span>
                        </p>
                        <p className="text-sm mt-1"><strong>Client:</strong> {order.clientId?.name}</p>
                      </div>
                      <span className={`badge ${getStatusColor(order.status)}`}>
                        {getStatusLabel(order.status)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
