const { Router } = require("express");
const { validarArchivoSubir, validarJWT, tieneRol, validarCampos } = require("../middlewares");
const { cargarArchivo, actualizarImagen, mostrarImagen, actualizarImagenCloudinary } = require("../controllers/uploadController");
const { param } = require("express-validator");
const { coleccionesPermitidas } = require("../helpers");

const router = Router();

router.post("/", validarArchivoSubir, cargarArchivo);

router.put("/:coleccion/:id", [
    validarJWT,
    tieneRol("ADMIN_ROL", "USER_ROL"),
    validarArchivoSubir,
    param("id").isMongoId("Debe ser un mongo ID valido"),
    param("coleccion").custom( colecc => coleccionesPermitidas( colecc, ["usuarios", "productos"])),
    validarCampos
], actualizarImagenCloudinary);

router.get("/:coleccion/:id", [
    param("id").isMongoId().withMessage("Debe ser un un id de mongo valido"),
    param("coleccion").custom( c => coleccionesPermitidas( c, ["usuarios", "productos"])),
    validarCampos
], mostrarImagen)

module.exports = router;