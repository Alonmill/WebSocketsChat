const { Router } = require("express");
const { buscar, obtener } = require("../controllers/buscarController");
const { query, param } = require("express-validator");
const { validarCampos, validarJWT, tieneRol } = require("../middlewares");

const router = Router();


router.get("/:coleccion/:id", [
    validarJWT,
    param("id")
            .isMongoId().withMessage("Debe ser un mongo ID valido"),
    validarCampos
],obtener);

router.get("/:coleccion", [
    validarJWT,
    tieneRol("USER_ROL", "ADMIN_ROL", "VENTAS_ROL"),
    query("categoria")
        .optional()
        .isMongoId().withMessage("el id de categoria no es un mongoId valido"),
    query("estado")
        .optional()
        .isBoolean().withMessage("El estado debe ser boleano"),
    query("disponible")
        .optional()
        .isBoolean().withMessage("El disponible debe ser boleano"),
    query("precio")
        .optional()
        .isNumeric().withMessage("El precio debe ser un número"),
    query("google")
        .optional()
        .isBoolean().withMessage("El google debe ser booleano"),
    query("rol")
        .optional()
        .isIn(["admin", "ventas", "user"]).withMessage("el rol solo debe ser admin, user o ventas"),
    query("limite")
        .optional()
        .isNumeric().withMessage("El limite solo debe ser valor numerico"),
    query("desde")
        .optional()
        .isNumeric().withMessage("El desde solo debe ser de valor numerico"),
    validarCampos,
], buscar);


module.exports = router;