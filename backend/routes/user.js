const express = require('express');
const {
    userById,
    allUsers,
    getUser,
    addUser,
    updateUser,
    deleteUser,
    userPhoto
} = require('../controllers/user');
const { requireSignin, hasAuthorization } = require('../middlewares/auth');
const upload = require('../middlewares/uploadPhoto');
const router = express.Router();


router.get('/secret/:userId', requireSignin, (req, res) => {
    res.json({
        user: req.profile
    });
});

router.get('/all', requireSignin, allUsers);
router.post('/', requireSignin, addUser);
router.get('/:userId', requireSignin, getUser);
router.delete('/:userId', requireSignin, hasAuthorization, deleteUser);
router.put(
    '/:userId',
    requireSignin,
    hasAuthorization,
    upload.single('photo'),
    updateUser
);
router.get('/photo/:userId', userPhoto);

// Paramètre : charger automatiquement le user (get profile)
router.param('userId', userById);

module.exports = router;