const { request, response } = require("express");
const { Usuario, Categoria, Producto } = require("../models");
const { ObjectId } = require("mongoose").Types;

const coleccionesPermitidas = [
    "usuarios",
    "categorias",
    "productos",
    "roles",
]

const obtenerUsuario = async( id, req = request, res = response) => {
    try {
        const { rol } = req.usuarioAutenticado;

        if ( rol !== "ADMIN_ROL") {
            return res.status(403).json({
                msg: "No tienes permiso para mirar los usuarios"
            })
        }
        //siempre debe ir asi la consulta a la db despues 
        // de validar el rol del usuario
    //ya que si el usuario no tiene permiso no se debe mandar la query
        const usuario = await Usuario.findById( id );

        if (!usuario) {
            return res.status(404).json({
                msg: "Usuario no existe"
            })
        }

        res.json( usuario);

    } catch (error) {
        console.error( error );
        res.status(500).json({
            msg: "Error interno en el servidor"
        })
    }
}




const buscarUsuarios = async( req = request,  res = response) => {
   try {
        const { q, rol, estado, google, limite = 5, desde} = req.query;
        const rolAutenticado = req.usuarioAutenticado.rol;
        
        const condiciones = [];
        const filtros = {};
        const rolesMap = {
            admin: "ADMIN_ROL",
            user: "USER_ROL",
            ventas: "VENTAS_ROL"
        }

        if ( rolAutenticado !== "ADMIN_ROL") {
            return res.status(400).json("no tienes permiso para hacer esta peticion");
        }

        if ( rol ) {
                const rolDB = rolesMap[rol.toLowerCase()];
                if ( !rolDB ) {
                    return res.status(400).json({
                        msg: `Rol invalido solo se aceptan estos roles ${Object.keys(rolesMap)}`
                    })
                }
                filtros.rol = rolDB;
            }

            if ( estado !== undefined ) filtros.estado = estado === "true";
            if ( google !== undefined ) filtros.google = google === "true";

            if ( q ) {
                const regex = new RegExp( q, "i");

                condiciones.push({ nombre: regex}, {correo: regex}); 
            }

            const query = {...filtros};

            if ( condiciones.length ) query.$or = condiciones;

            const [usuarios, total ] = await Promise.all([
                Usuario.find( query ).limit( limite).skip( desde),
                Usuario.countDocuments( query )
            ])

            res.json({
                total,
                results: usuarios
            })

        

   } catch (error) {
        console.error( error );
        res.status(500).json({
            msg: "Error interno en el servidor"
        })
   }
}

const obtenerCategoria = async( id, req = response, res = response) => {
    try {
        const { rol } = req.usuarioAutenticado;

        if ( rol !== "ADMIN_ROL") {
            return res.status(404).json({
                msg: "Solo los administradores pueden ver las categorias"
            })
        }

        const categoria = await Categoria.findById( id );
        
        if( !categoria ) {
            return res.status(404).json({
                msg: "Usuario no existe"
            })
        }

        res.json( categoria );


    } catch (error) {
        console.error( error );
        res.status(500).json({
            msg: "Error interno en el servidor"
        })
    }
}

const buscarCategorias = async( req = request, res = response) => {
  try {
    const {q, estado, limite = 5, desde} = req.query
    const { rol } = req.usuarioAutenticado;

    if ( rol === "VENTAS_ROL") {
        return res.status(403).json({
            msg: "no tienes permitido hacer esta peticion"
        })
    }
    const filtros = { estado: true};
    if ( rol === "ADMIN_ROL") {
        delete filtros.estado;
    }

    const puedeBuscarPorTexto = ["ADMIN_ROL", "USER_ROL"].includes(rol);

    if ( estado !== undefined ) {
        if ( rol !== "ADMIN_ROL") {
            return res.status(403).json({
                msg: "No tienes permiso para filtrar por estado"
            })
        }

        filtros.estado = estado === "true"
    }

    if ( puedeBuscarPorTexto && q) {
            const regex = new RegExp( q, "i");

            filtros.nombre = regex;
    }

    const [ categorias, total ] = await Promise.all([
        Categoria.find(filtros).limit( limite ).skip( desde ),
        Categoria.countDocuments(filtros)
    ])

    res.json({
        total,
        categorias
    })

    
  } catch (error) {
        console.error( error );
        res.status(500).json({
            msg: "Error interno en el servidor"
        }) 
  }
}

const buscarProductos = async( req = request, res = response ) => {
   try {
        const { q, precio, categoria, estado, disponible } = req.query;
        const { rol } = req.usuarioAutenticado;
        if ( rol === "VENTAS_ROL") {
            return res.status(403).json({
                msg: "No tienes permiso para hacer peticiones"
            })
        }

        const condiciones = [];
        
        const filtros = { estado: true, disponible: true };

        if ( rol === "ADMIN_ROL") {
            delete filtros.estado;
            delete filtros.disponible
        }

        if ( categoria ) {
        const categoriaDB = await Categoria.findById( categoria );

        if ( !categoriaDB ) {
            return res.status(400).json({
                msg: "Esa categoria no existe en la base de datos"
            })
        }

        if ( !categoriaDB.estado && rol === "USER_ROL" ) {
            return res.json( `no hay productos para mostrar con esta categoria ${categoriaDB.nombre}`)
        }
        }   

        if (categoria) filtros.categoria = categoria;

        if ( estado !== undefined) {
            if ( rol !== "ADMIN_ROL") {
                return res.status(403).json({
                    msg: "solo el administrador puede hacer este filtro por estado"
                })
            }
            filtros.estado = estado === "true"
        }

        if ( disponible !== undefined) {
            if ( rol !== "ADMIN_ROL") {
                return res.status(403).json({
                    msg: "solo el administrador puede hacer este filtro por disponibilidad"
                })
            }
            filtros.disponible = disponible === "true"
        }
        
        
        if ( precio ) {
            const numero = +precio;
            const esNumero = precio.trim() !== "" && !Number.isNaN(numero);

            if ( esNumero ) filtros.precio = +precio;
        }

        if ( q ) {
            const regex = new RegExp( q, "i");

            condiciones.push({nombre: regex}, {descripcion: regex});
        }

        const query = {...filtros};

        if ( condiciones.length) query.$or = condiciones;

        const [productos, total ] = await Promise.all([
            Producto.find( query ).populate("categoria", "nombre estado"),
            Producto.countDocuments( query )
        ])

        res.json({
            total,
            results: productos
        })
   } catch (error) {
        console.error( error );
        res.status(500).json({
            msg: "Error interno en el servidor"
        }); 
   }
}   

const ObtenerProductoId = async( id, req = response, res = response ) => {
   try {
    const { rol } = req.usuarioAutenticado;
    const producto = await Producto.findById( id ).populate("categoria", "nombre estado");
    
    if ( !producto ) {
        return res.status(400).json({
            msg: "No existe el producto en la base de datos",
        })
    }

    if ( rol === "USER_ROL") {
        if ( !producto.estado || !producto.disponible ) {
            return res.status(400).json({
                msg: "Producto no disponible"
            })
        }

        if ( !producto.categoria.estado ) {
            return res.status(400).json({
                msg: "La categoria no esta disponible para este producto"
            })
        }
    }

    res.json( producto )

   } catch (error) {
        console.error( error );
        res.status(500).json({
            msg: "Error interno en el servidor"
        })
   }
}

const obtener = async(  req = request, res = response) => {
    const { coleccion , id } = req.params;
    if ( !coleccionesPermitidas.includes( coleccion )) {
        return res.status(400).json({
            msg: `las colecciones permitidas son: ${coleccionesPermitidas}`
        })
    }

    switch ( coleccion ) {
        case "usuarios": 
            obtenerUsuario( id, req, res)
        break;
        case "productos": 
            ObtenerProductoId( id, req,  res);
        break;
        case "categorias": 
            obtenerCategoria( id, req, res);
        break;
        
    }

}

const buscar = async( req = request, res = response) => {
    const { coleccion, id } = req.params;

    if ( !coleccionesPermitidas.includes( coleccion ) ) {
        return res.status(400).json({
            msg: `las colecciones permitidas son ${coleccionesPermitidas}`
        })
    }

    switch (coleccion) {
        case "usuarios": 
            buscarUsuarios( req, res )
        break;
        case "categorias":
            buscarCategorias( req, res )
        break;
        case "productos":
            buscarProductos( req, res )
        break;
        default: 
            res.status(500).json({msg: "Se me olvido hacer esta busqueda"})
    }
}

module.exports = {
    buscar,
    obtener,
}