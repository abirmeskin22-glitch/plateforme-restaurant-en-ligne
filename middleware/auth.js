import { verifyToken, getTokenFromRequest } from '../lib/auth';
import connectDB from '../lib/mongodb';
import User from '../models/User';

export async function requireAuth(req, allowedRoles = []) {
  try {
    await connectDB();
    
    const token = getTokenFromRequest(req);
    
    if (!token) {
      return { error: 'Non authentifié', status: 401 };
    }

    const decoded = verifyToken(token);
    
    if (!decoded) {
      return { error: 'Token invalide', status: 401 };
    }

    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return { error: 'Utilisateur non trouvé', status: 404 };
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
      return { error: 'Accès refusé', status: 403 };
    }

    return { user };
  } catch (error) {
    console.error('Erreur dans requireAuth:', error);
    return { error: 'Erreur d\'authentification', status: 500 };
  }
}

