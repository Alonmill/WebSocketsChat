const { Router } = require("express");
const { body, param, query} = require("express-validator");
const { validarCampos, validarJWT, tieneRol } = require("../middlewares");
const { existeCategoria, existeProducto } = require("../helpers/db-validatos");
const { crearProducto, obtenerProductos, obtenerProducto, actualizarProducto, eliminarProducto } = require("../controllers/productoController");

const router = Router();

router.get("/", [
    query("limite")
        .optional()
        .isNumeric().withMessage("Solo valor numerico"),
    query("desde")
        .optional()
        .isNumeric().withMessage("solo valor numerico"),
    validarCampos,
], obtenerProductos)

router.get("/:idPro", [
    param("idPro")
        .isMongoId().withMessage("Debe ser un id de Mongo valido")
        .custom( existeProducto),
    validarCampos
], obtenerProducto)

router.post("/", [
    validarJWT,
    body("nombre").notEmpty().withMessage("El campo es obligatorio"),
    body("precio").optional().isNumeric().withMessage("Debe contener solo numeros"),
    body("categoria")
        .isMongoId().withMessage("no es un id de mongo valido")
        .custom( existeCategoria ),
    body("descripcion")
        .trim()
        .notEmpty().withMessage("La descripcion es obligatoria")
        .isLength({min: 10, max: 500}).withMessage("La descripción debe tener entre 10 y 500 caracteres"),
    validarCampos
], crearProducto)

router.put("/:idPro", [
    validarJWT,
    param("idPro")
        .isMongoId().withMessage("Debe ser un id de Mongo valido")
        .custom( existeProducto ),
    body("precio")
        .optional()
        .isNumeric().withMessage("Debe contener solo numeros"),
    body("descripcion")
        .optional()
        .trim()
        .isLength({min: 10, max: 500}).withMessage("La descripcion debe tener entre 10 y 500 caracteres"),
    validarCampos
], actualizarProducto)

router.delete("/:idPro", [
    validarJWT,
    tieneRol("ADMIN_ROL"),
    param("idPro")
        .isMongoId().withMessage("Debe ser un id de Mongo valido")
        .custom( existeProducto ),
    validarCampos
], eliminarProducto)


module.exports = router;