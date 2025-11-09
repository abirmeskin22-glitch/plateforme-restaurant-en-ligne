import connectDB from '../../../lib/mongodb';
import MenuItem from '../../../models/MenuItem';
import { requireAuth } from '../../../middleware/auth';

export default async function handler(req, res) {
  await connectDB();
  const { id } = req.query;

  if (req.method === 'GET') {
    try {
      const menuItem = await MenuItem.findById(id).populate('restaurantId', 'name restaurantName');

      if (!menuItem) {
        return res.status(404).json({ error: 'Article non trouvé' });
      }

      res.status(200).json({ menuItem });
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'article:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  } else if (req.method === 'PATCH') {
    try {
      const authResult = await requireAuth(req, ['restaurant']);
      
      if (authResult.error) {
        return res.status(authResult.status).json({ error: authResult.error });
      }

      const menuItem = await MenuItem.findById(id);

      if (!menuItem) {
        return res.status(404).json({ error: 'Article non trouvé' });
      }

      if (menuItem.restaurantId.toString() !== authResult.user._id.toString()) {
        return res.status(403).json({ error: 'Accès refusé' });
      }

      const { name, description, price, image, tag, category, isAvailable } = req.body;

      if (name) menuItem.name = name;
      if (description) menuItem.description = description;
      if (price !== undefined) menuItem.price = price;
      if (image !== undefined) menuItem.image = image;
      if (tag !== undefined) menuItem.tag = tag;
      if (category !== undefined) menuItem.category = category;
      if (isAvailable !== undefined) menuItem.isAvailable = isAvailable;

      await menuItem.save();

      res.status(200).json({ menuItem });
    } catch (error) {
      console.error('Erreur lors de la mise à jour de l\'article:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  } else if (req.method === 'DELETE') {
    try {
      const authResult = await requireAuth(req, ['restaurant']);
      
      if (authResult.error) {
        return res.status(authResult.status).json({ error: authResult.error });
      }

      const menuItem = await MenuItem.findById(id);

      if (!menuItem) {
        return res.status(404).json({ error: 'Article non trouvé' });
      }

      if (menuItem.restaurantId.toString() !== authResult.user._id.toString()) {
        return res.status(403).json({ error: 'Accès refusé' });
      }

      await MenuItem.findByIdAndDelete(id);

      res.status(200).json({ message: 'Article supprimé' });
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'article:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  } else {
    res.status(405).json({ error: 'Méthode non autorisée' });
  }
}

