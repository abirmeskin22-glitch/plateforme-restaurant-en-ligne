import connectDB from '../../lib/mongodb';
import User from '../../models/User';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Méthode non autorisée' });
  }

  try {
    await connectDB();

    const restaurants = await User.find({ role: 'restaurant' })
      .select('name email restaurantName restaurantAddress phone');

    res.status(200).json({ restaurants });
  } catch (error) {
    console.error('Erreur lors de la récupération des restaurants:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
}

