import connectDB from '../../../lib/mongodb';
import Order from '../../../models/Order';
import { requireAuth } from '../../../middleware/auth';

export default async function handler(req, res) {
  await connectDB();
  const { id } = req.query;

  if (req.method === 'GET') {
    try {
      const authResult = await requireAuth(req);
      
      if (authResult.error) {
        return res.status(authResult.status).json({ error: authResult.error });
      }

      const order = await Order.findById(id)
        .populate('clientId', 'name email phone')
        .populate('restaurantId', 'name restaurantName restaurantAddress')
        .populate('livreurId', 'name phone');

      if (!order) {
        return res.status(404).json({ error: 'Commande non trouvée' });
      }

      // Vérifier les permissions
      const { user } = authResult;
      const clientId = order.clientId._id?.toString() || order.clientId.toString();
      const restaurantId = order.restaurantId._id?.toString() || order.restaurantId.toString();
      const livreurId = order.livreurId ? (order.livreurId._id?.toString() || order.livreurId.toString()) : null;
      
      if (
        !(user.role === 'client' && clientId === user._id.toString()) &&
        !(user.role === 'restaurant' && restaurantId === user._id.toString()) &&
        !(user.role === 'livreur' && livreurId === user._id.toString()) &&
        !(user.role === 'livreur' && !livreurId && order.status === 'ready')
      ) {
        return res.status(403).json({ error: 'Accès refusé' });
      }

      res.status(200).json({ order });
    } catch (error) {
      console.error('Erreur lors de la récupération de la commande:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  } else if (req.method === 'PATCH') {
    try {
      const authResult = await requireAuth(req);
      
      if (authResult.error) {
        return res.status(authResult.status).json({ error: authResult.error });
      }

      const { user } = authResult;
      const { status } = req.body;

      const order = await Order.findById(id);

      if (!order) {
        return res.status(404).json({ error: 'Commande non trouvée' });
      }

      // Vérifier les permissions selon le rôle
      const clientId = order.clientId._id?.toString() || order.clientId.toString();
      const restaurantId = order.restaurantId._id?.toString() || order.restaurantId.toString();
      const currentLivreurId = order.livreurId ? (order.livreurId._id?.toString() || order.livreurId.toString()) : null;
      
      if (user.role === 'client') {
        // Les clients ne peuvent annuler que leurs commandes en attente
        if (status === 'cancelled' && order.status === 'pending' && clientId === user._id.toString()) {
          order.status = 'cancelled';
        } else {
          return res.status(403).json({ error: 'Action non autorisée' });
        }
      } else if (user.role === 'restaurant') {
        // Les restaurants peuvent changer le statut de leurs commandes
        if (restaurantId === user._id.toString()) {
          if (status && ['confirmed', 'preparing', 'ready', 'cancelled'].includes(status)) {
            order.status = status;
          }
        } else {
          return res.status(403).json({ error: 'Accès refusé' });
        }
      } else if (user.role === 'livreur') {
        // Les livreurs peuvent accepter des commandes ou mettre à jour le statut
        if (status === 'out_for_delivery' && order.status === 'ready' && !currentLivreurId) {
          order.livreurId = user._id;
          order.status = 'out_for_delivery';
        } else if (status === 'delivered' && currentLivreurId === user._id.toString()) {
          order.status = 'delivered';
        } else {
          return res.status(403).json({ error: 'Action non autorisée' });
        }
      }

      await order.save();

      const populatedOrder = await Order.findById(order._id)
        .populate('clientId', 'name email phone')
        .populate('restaurantId', 'name restaurantName')
        .populate('livreurId', 'name phone');

      res.status(200).json({ order: populatedOrder });
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la commande:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  } else if (req.method === 'DELETE') {
    try {
      const authResult = await requireAuth(req, ['client']);
      
      if (authResult.error) {
        return res.status(authResult.status).json({ error: authResult.error });
      }

      const order = await Order.findById(id);

      if (!order) {
        return res.status(404).json({ error: 'Commande non trouvée' });
      }

      const clientId = order.clientId._id?.toString() || order.clientId.toString();
      if (clientId !== authResult.user._id.toString() || order.status !== 'pending') {
        return res.status(403).json({ error: 'Suppression non autorisée' });
      }

      await Order.findByIdAndDelete(id);

      res.status(200).json({ message: 'Commande supprimée' });
    } catch (error) {
      console.error('Erreur lors de la suppression de la commande:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  } else {
    res.status(405).json({ error: 'Méthode non autorisée' });
  }
}
