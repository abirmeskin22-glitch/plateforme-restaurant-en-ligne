import connectDB from '../../../lib/mongodb';
import { requireAuth } from '../../../middleware/auth';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Méthode non autorisée' });
  }

  try {
    const authResult = await requireAuth(req);
    
    if (authResult.error) {
      return res.status(authResult.status).json({ error: authResult.error });
    }

    res.status(200).json({ user: authResult.user });
  } catch (error) {
    console.error('Erreur lors de la récupération du profil:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
}

