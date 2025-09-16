const _ = require('lodash');
const User = require('../models/user');

exports.allUsers = async (req, res) => {
    try {
        const users = await User.find().select('name email updated created role');
        res.json(users);
    } catch (err) {
        res.status(400).json({ error: 'Erreur lors de la récupération des utilisateurs.' });
    }
};

exports.addUser = async (req, res) => {
    try {
        const user = new User(req.body);
        const savedUser = await user.save();
        savedUser.hashed_password = undefined;
        savedUser.salt = undefined;
        res.json({ message: 'Utilisateur ajouté avec succès.', user: savedUser });
    } catch (err) {
        res.status(400).json({ error: 'Erreur lors de la création de l\'utilisateur.', details: err.message });
    }
};

exports.userById = async (req, res, next, id) => {
    try {
        const user = await User.findById(id);
        if (!user) return res.status(400).json({ error: 'Utilisateur introuvable.' });
        req.profile = user;
        next();
    } catch (err) {
        res.status(400).json({ error: 'Erreur lors de la récupération de l\'utilisateur.' });
    }
};

// Récupérer un utilisateur (données sans mot de passe)
exports.getUser = (req, res) => {
    const user = req.profile.toObject();
    delete user.hashed_password;
    delete user.salt;
    res.json(user);
};

// Afficher la photo d'un utilisateur
exports.userPhoto = (req, res, next) => {
    if (req.profile.photo && req.profile.photo.data) {
        res.set('Content-Type', req.profile.photo.contentType);
        return res.send(req.profile.photo.data);
    }
    next();
};

exports.updateUser = async (req, res) => {
    try {
        let user = req.profile;

        const { name, email } = req.body;
        if (name) user.name = name;
        if (email) user.email = email;

        user.updated = Date.now();

        if (req.file) {
            user.photo.data = req.file.buffer;
            user.photo.contentType = req.file.mimetype;
        }

        const updatedUser = await user.save();
        updatedUser.hashed_password = undefined;
        updatedUser.salt = undefined;
        res.json(updatedUser);
    } catch (error) {
        console.error("Erreur mise à jour utilisateur:", error);
        res.status(400).json({ error: "Erreur lors de la mise à jour de l'utilisateur." });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const userId = req.profile._id;
        const result = await User.deleteOne({ _id: userId });

        if (result.deletedCount === 0) {
            return res.status(404).json({ error: 'Utilisateur introuvable.' });
        }

        res.json({ message: 'Utilisateur supprimé avec succès.' });
    } catch (err) {
        console.error('Erreur suppression utilisateur:', err);
        res.status(400).json({ error: 'Erreur lors de la suppression de l\'utilisateur.' });
    }
};