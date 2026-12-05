const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.get('/giris', authController.get_giris);   // formu göster
router.post('/giris', authController.post_giris); // formu işle
router.get('/cikis', authController.cikis);

module.exports = router;