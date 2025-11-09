import connectDB from '../../../lib/mongodb';
import MenuItem from '../../../models/MenuItem';
import { requireAuth } from '../../../middleware/auth';

export default async function handler(req, res) {
  await connectDB();

  if (req.method === 'GET') {
    try {
      const { restaurantId } = req.query;
      let menuItems;

      if (restaurantId) {
        menuItems = await MenuItem.find({ restaurantId, isAvailable: true })
          .populate('restaurantId', 'name restaurantName');
      } else {
        // Si l'utilisateur est un restaurant, retourner seulement ses articles
        const authResult = await requireAuth(req);
        if (!authResult.error && authResult.user?.role === 'restaurant') {
          menuItems = await MenuItem.find({ restaurantId: authResult.user._id })
            .populate('restaurantId', 'name restaurantName');
        } else {
          menuItems = await MenuItem.find({ isAvailable: true })
            .populate('restaurantId', 'name restaurantName');
        }
      }

      res.status(200).json({ menuItems });
    } catch (error) {
      console.error('Erreur lors de la récupération du menu:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  } else if (req.method === 'POST') {
    try {
      const authResult = await requireAuth(req, ['restaurant']);
      
      if (authResult.error) {
        return res.status(authResult.status).json({ error: authResult.error });
      }

      const { name, description, price, image, tag, category } = req.body;

      if (!name || !description || !price) {
        return res.status(400).json({ error: 'Champs requis manquants' });
      }

      const menuItem = await MenuItem.create({
        restaurantId: authResult.user._id,
        name,
        description,
        price,
        image: image || '',
        tag: tag || '',
        category: category || '',
        isAvailable: true,
      });

      res.status(201).json({ menuItem });
    } catch (error) {
      console.error('Erreur lors de la création du menu:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  } else {
    res.status(405).json({ error: 'Méthode non autorisée' });
  }
}

