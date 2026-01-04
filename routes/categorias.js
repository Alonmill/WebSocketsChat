const { Router } = require("express");
const { body, query, param } = require("express-validator");
const { validarJWT, validarCampos, tieneRol} = require("../middlewares");
const { crearCategoria, obtenerCategorias, obtenerCategoria, actualizarCategoria, eliminarCategoria } = require("../controllers/categoriaController");
const { existeCategoria } = require("../helpers/db-validatos");



const router = Router();

router.get("/", [
    validarJWT,
    query("limite").optional().isNumeric().withMessage("Solo valor numerico"),
    query("desde").optional().isNumeric().withMessage("Solo valor numerico"),
    validarCampos
],obtenerCategorias)

router.get("/:idCat", [
    validarJWT,
    tieneRol("ADMIN_ROL"),
    param("idCat")
        .custom( existeCategoria )
        .isMongoId().withMessage("Debe ser un id de Mongo valido"),
    validarCampos
], obtenerCategoria)

router.post("/", [
    validarJWT,
    tieneRol("ADMIN_ROL"),
    body("nombre")
        .notEmpty().withMessage("El nombre es obligatorio")
        .isAlpha().withMessage("Solo letras")
        .isLength({min: 3}).withMessage("Como minimo 3 letras"),
    validarCampos
], crearCategoria)


router.put("/:idCat", [
    validarJWT,
    tieneRol("ADMIN_ROL"),
    param("idCat")
        .isMongoId().withMessage("Debe ser un id de Mongo valido")
        .custom( existeCategoria ),
    body("nombre")
        .optional()
        .isAlpha().withMessage("solo letras")
        .isLength({min: 2}).withMessage("Como minimo 2 letras"),

    validarCampos,
], actualizarCategoria)

router.delete("/:idCat", [
    validarJWT,
    tieneRol("ADMIN_ROL"),
    param("idCat")
        .isMongoId().withMessage("Debe ser un id de Mongo valido")
        .custom( existeCategoria ),
    validarCampos
], eliminarCategoria)


module.exports = router;