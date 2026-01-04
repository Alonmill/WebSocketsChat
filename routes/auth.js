const { Router } = require("express");
const { body } = require("express-validator");
const { login, googleSignIn, renovarToken } = require("../controllers/authController");
const { validarCampos } = require("../middlewares/validarCampos");
const { validarJWT } = require("../middlewares");

const router = Router();

router.post("/login", [
  body("correo")
  .notEmpty().withMessage("El correo es obligatorio")
  .isEmail().withMessage("Correo no válido"),
  body("contraseña")
  .notEmpty().withMessage("La contraseña es obligatoria"),
  validarCampos
] ,login)

router.post("/google", [
    body("id_token").notEmpty().withMessage("El id_token es necesario"),
    validarCampos
], googleSignIn)


router.get("/", validarJWT, renovarToken)

module.exports = router;