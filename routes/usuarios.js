const { Router } = require('express');
const { body, param, query } = require("express-validator");
const {usuariosGet, usuarioDelete, usuarioPatch, usuarioPost, usuarioPut, usuarioGetId} = require('../controllers/usuarioController');


const { validarCampos,
        validarJWT,
        esAdminRole,
        tieneRol
}    = require("../middlewares");

const { esRolValido, emailExiste, existeUsuarioPorId } = require('../helpers/db-validatos');


const router = Router();

router.get("/", [
    query("limite").optional().isNumeric().withMessage("Solo valores numericos"),
    query("desde").optional().isNumeric().withMessage("Solo valores numericos"),
    validarCampos,
],usuariosGet)


router.get("/:id", [
    param("id")
    .isMongoId().withMessage("No es un id Valido")
    .custom( existeUsuarioPorId ),
    validarCampos
], usuarioGetId);

router.post("/", [
    body("correo")
        .isEmail().withMessage("El correo debe ser valido")
        .custom( emailExiste ),
    body("nombre")
        .notEmpty().withMessage("El campo es obligatorio")
        .isAlpha().withMessage("Solo letras")
        .isLength({min: 3}).withMessage("el nombre debe tener como minimo 3 letras"),
    body("password")
        .isStrongPassword({
            minLength: 6,
            minLowercase: 1,
            minUppercase: 1,
            minNumbers: 1,
            minSymbols: 1,
        }).withMessage("La contraseña debe tener como minimo 6 caracteres incluyendo mayuscula, minuscula, numero, simbolos"),
    body("rol").custom( esRolValido ),
    validarCampos,
], usuarioPost)

router.put("/:idUsu", [
    param("idUsu")
        .isMongoId().withMessage("No es un id Valido")
        .custom( existeUsuarioPorId ),
        body("password")
        .optional()
        .isStrongPassword({
            minLength: 6,
            minLowercase: 1,
            minUppercase: 1,
            minNumbers: 1,
            minSymbols: 1,
        }).withMessage("La contraseña debe tener como minimo 6 caracteres incluyendo mayuscula, minuscula, numero, simbolos"),
        body("rol").optional().custom( esRolValido ),
        validarCampos
], usuarioPut)

router.delete("/:id", [
    validarJWT,
    // esAdminRole,
    tieneRol("ADMIN_ROL"),
    param("id")
        .isMongoId().withMessage("El id debe ser valido")
        .custom( existeUsuarioPorId ),
        validarCampos
],usuarioDelete)

router.patch("/", usuarioPatch)

module.exports = router;