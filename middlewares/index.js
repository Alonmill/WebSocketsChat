
const  validarCampos  = require('../middlewares/validarCampos');
const  validarJWT  = require('../middlewares/validar-jwt');
const  validaRoles  = require('../middlewares/validar-rol');
const validarArchivoSubir = require("../middlewares/validar-archivo");


module.exports = {
    ...validaRoles,
    ...validarJWT,
    ...validarCampos,
    ...validarArchivoSubir
}