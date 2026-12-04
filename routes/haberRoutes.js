const express = require('express');
const router = express.Router();
const haberController = require('../controllers/haberController');

// index.js'te bu router'ı '/haberler' adresine bağlayacağız, yani:
router.get('/', haberController.liste);        // /haberler
router.get('/:slug', haberController.detay);   // /haberler/herhangi-bir-slug

module.exports = router;