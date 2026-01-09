const { comprobarJWT } = require("../helpers");
const  {ChatMensajes, Usuario} = require("../models");

const chatMensajes = new ChatMensajes();

const socketController = async( socket, io ) => {
    const token = socket.handshake.headers["x-token"];
    const usuario = await comprobarJWT( token );


    if(!usuario) {
        return socket.disconnect();
    }

    //agregar usuario conectado
    chatMensajes.conectarUsuario( usuario );
    io.emit("usuarios-activos", chatMensajes.usuarioArr );
    io.emit("usuarios-activos-chatPrivado", chatMensajes.usuarioArr);
    socket.emit("recibir-mensaje", chatMensajes.ultimos10);

    //conectarlo a una sala especial
    socket.join( usuario.id )

    //limpiar cuando alguien se desconecta
    socket.on("disconnect", () => {
        chatMensajes.desconectarUsuario(usuario.id);
        io.emit("usuarios-activos", chatMensajes.usuarioArr );
    })

    // socket.on("abrir-chat-privado", (uid) => {
    //     const roomPrivada = [usuario.id, uid].sort().join("-");
    //     socket.join( roomPrivada );
    // })

    socket.on("enviar-mensaje", async({ mensaje, img, de, para}, callback) => {
        // const roomPrivada = [usuario.id, uid].sort().join("-");
        
        try {
            if ( para.uid ) {
                const usuarioDB = await Usuario.findById( para.uid );
                if (usuarioDB) {
                    
                    return socket.to( para.uid ).emit("mensaje-privado", {
                        de,
                        para,
                        mensaje,
                        tipo: "privado",
                        img,
                        
                    })
                }
            }
            
            chatMensajes.enviarMensaje( usuario.id, usuario.nombre, mensaje, usuario.img);
            
            io.emit("recibir-mensaje", chatMensajes.ultimos10);

        } catch (error) {
            console.error(error);
            callback("el id que mandaste no pertenece a ningun usuario")
        }
    })
}



module.exports = {
    socketController,
}