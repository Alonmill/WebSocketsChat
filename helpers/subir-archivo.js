
const { v4: uuidv4 } = require('uuid'); 
const path = require("path");

const subirArchivo = ({files, extensionesPermitidas = ["png", "jpg", "gif", "jpeg"], carpeta = ""} = {}) => {
    return new Promise((resolve, reject) => {
        const {archivo} = files;

        const nombreCortado = archivo.name.split(".");
        const extension = nombreCortado.at(-1);

        if ( !extensionesPermitidas.includes(extension)) {
           return reject(`la extension ${extension} no es valida, extensiones permitidas son ${extensionesPermitidas}`)
        }

        const nombreTemp = uuidv4() + "." + extension;  
        const uploadPath = path.join(__dirname, "../uploads/", carpeta, nombreTemp);

        archivo.mv(uploadPath, (err) => {
            if (err) {
              reject("Error al subir el archivo")
            }

            resolve(`${nombreTemp}`)
        })
    })
}

module.exports = {
    subirArchivo
}