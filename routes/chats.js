const {Router} = require("express");
const { tieneRol, validarJWT, validarCampos } = require("../middlewares");
const {param} = require("express-validator");
const { existeUsuarioPorId } = require("../helpers");
const { chatPrivado, chatGeneral, todosLosUsuarios } = require("../controllers/chatController");
const router = Router();

router.get("/privado/:uid", [
    validarJWT,
    tieneRol("USER_ROL", "ADMIN_ROL"),
    param("uid").isMongoId().withMessage("Debe ser un mongoId valido"),
    param("uid").custom(existeUsuarioPorId),
    validarCampos
], chatPrivado)

router.get("/general", [
    validarJWT,
    validarCampos,
], chatGeneral)

router.get("/", [
    validarJWT,
    validarCampos
], todosLosUsuarios)


module.exports = router;