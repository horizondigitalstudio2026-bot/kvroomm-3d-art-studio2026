const express = require('express');
const router = express.Router();
const api = require('../controllers/apiController');

router.get('/session', api.getSession);
router.get('/stats', api.getStats);
router.get('/categories', api.getCategories);
router.get('/images/popular', api.getPopularImages);
router.get('/shop', api.getShopImages);
router.get('/artwork/:uuid', api.getArtwork);

// NOTE: /api/auth/*, /api/shop/publish, /api/chatvroomm/*, etc. seront ajoutes
// dans les prochains modules (authentification, publication, chats...).

module.exports = router;