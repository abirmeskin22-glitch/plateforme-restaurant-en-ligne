import connectDB from '../../../lib/mongodb';
import Order from '../../../models/Order';
import { requireAuth } from '../../../middleware/auth';

export default async function handler(req, res) {
  await connectDB();

  if (req.method === 'GET') {
    try {
      const authResult = await requireAuth(req);
      
      if (authResult.error) {
        return res.status(authResult.status).json({ error: authResult.error });
      }

      const { user } = authResult;
      let orders;

      // Récupérer les commandes selon le rôle
      if (user.role === 'client') {
        orders = await Order.find({ clientId: user._id })
          .populate('restaurantId', 'name restaurantName')
          .populate('livreurId', 'name')
          .sort({ createdAt: -1 });
      } else if (user.role === 'restaurant') {
        orders = await Order.find({ restaurantId: user._id })
          .populate('clientId', 'name email phone')
          .populate('livreurId', 'name')
          .sort({ createdAt: -1 });
      } else if (user.role === 'livreur') {
        orders = await Order.find({ 
          $or: [
            { livreurId: user._id },
            { livreurId: null, status: 'ready' }
          ]
        })
          .populate('clientId', 'name email phone')
          .populate('restaurantId', 'name restaurantName restaurantAddress')
          .sort({ createdAt: -1 });
      } else {
        return res.status(403).json({ error: 'Accès refusé' });
      }

      res.status(200).json({ orders });
    } catch (error) {
      console.error('Erreur lors de la récupération des commandes:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  } else if (req.method === 'POST') {
    try {
      const authResult = await requireAuth(req, ['client']);
      
      if (authResult.error) {
        return res.status(authResult.status).json({ error: authResult.error });
      }

      const { user } = authResult;
      const { restaurantId, items, deliveryAddress, deliveryPhone, notes } = req.body;

      if (!restaurantId || !items || items.length === 0 || !deliveryAddress || !deliveryPhone) {
        return res.status(400).json({ error: 'Champs requis manquants' });
      }

      // Calculer le total
      const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

      const order = await Order.create({
        clientId: user._id,
        restaurantId,
        items,
        totalAmount,
        deliveryAddress,
        deliveryPhone,
        notes: notes || '',
        status: 'pending',
      });

      const populatedOrder = await Order.findById(order._id)
        .populate('restaurantId', 'name restaurantName')
        .populate('clientId', 'name email');

      res.status(201).json({ order: populatedOrder });
    } catch (error) {
      console.error('Erreur lors de la création de la commande:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  } else {
    res.status(405).json({ error: 'Méthode non autorisée' });
  }
}
