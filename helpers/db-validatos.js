
const {Usuario, Categoria, Role, Producto} = require("../models");

const esRolValido =  async(rolPostman) => {
        const existeRol = await Role.findOne({ rol: rolPostman });
        if ( !existeRol ) {
            throw new Error(`El rol ${rolPostman} no existe en la coleccion`)
        }
} 


const emailExiste = async( correo ) => {
    const existe = await Usuario.findOne({ correo });
    if (existe) {
        throw new Error(`el correo ${correo} ya existe`);
    }
}

const existeUsuarioPorId = async( id ) => {
    const existe = await Usuario.findById(id);
    if ( !existe ) {
        throw new Error(`El id no existe: ${id}`);        
    }
}

const existeCategoria = async( id ) => {
   const categoria = await Categoria.findById( id );
   if (!categoria) {
        throw new Error(`el id no existe ${id}`)
   }
    
}


const existeProducto = async( id ) => {
    const producto = await Producto.findById( id );
    if (!producto) {
        throw new Error(`el id no existe ${id}`);
    }
}

const coleccionesPermitidas = ( coleccion = "", coleccionesValidas = []) => {
    const incluida = coleccionesValidas.includes( coleccion );

    if (!incluida) {
        throw new Error(`la coleccion ${coleccion} no es permitidas, las colecciones permitidas son ${coleccionesValidas}`)
    }

    return true;
}

module.exports = {
    esRolValido,
    emailExiste,
    existeUsuarioPorId,
    existeCategoria,
    existeProducto,
    coleccionesPermitidas
}