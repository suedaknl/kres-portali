const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Form içeren sayfalara CSRF token'ı ekleyen middleware
const csrf = require('../middleware/csrf');

// Aynı adres, farklı method: GET formu gösterir, POST form verisini işler
router.get('/giris', csrf, authController.get_giris);   // formu göster (token'la birlikte)
router.post('/giris', authController.post_giris);       // formu işle (csurf token'ı kontrol eder)
router.get('/cikis', authController.cikis);

module.exports = router;