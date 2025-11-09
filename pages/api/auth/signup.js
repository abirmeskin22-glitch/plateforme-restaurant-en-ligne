import connectDB from '../../../lib/mongodb';
import User from '../../../models/User';
import { generateToken } from '../../../lib/auth';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Méthode non autorisée' });
  }

  try {
    await connectDB();

    const { name, email, password, role, phone, address, restaurantName, restaurantAddress, vehicleType, licenseNumber } = req.body;

    // Validation
    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'Tous les champs requis doivent être remplis' });
    }

    if (!['client', 'livreur', 'restaurant'].includes(role)) {
      return res.status(400).json({ error: 'Rôle invalide' });
    }

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Cet email est déjà utilisé' });
    }

    // Créer l'utilisateur
    const userData = {
      name,
      email,
      password,
      role,
      phone: phone || '',
      address: address || '',
    };

    // Ajouter les champs spécifiques selon le rôle
    if (role === 'restaurant') {
      userData.restaurantName = restaurantName || '';
      userData.restaurantAddress = restaurantAddress || '';
    }

    if (role === 'livreur') {
      userData.vehicleType = vehicleType || '';
      userData.licenseNumber = licenseNumber || '';
    }

    const user = await User.create(userData);

    // Générer le token
    const token = generateToken(user._id, user.role);

    res.status(201).json({
      message: 'Inscription réussie',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Erreur lors de l\'inscription:', error);
    res.status(500).json({ error: 'Erreur serveur lors de l\'inscription' });
  }
}

