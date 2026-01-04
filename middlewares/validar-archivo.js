const { response, request } = require("express");


const validarArchivoSubir = (req = request, res = response, next) => {
    if ( !req.files || !req.files.archivo ) {
        return res.status(400).json({
            msg: "no se subio ningun archivo - validarArchivoSubir"
        })
    }

    next()
}

module.exports = {
    validarArchivoSubir
}