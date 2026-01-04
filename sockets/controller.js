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
    socket.emit("recibir-mensaje", chatMensajes.ultimos10);

    //conectarlo a una sala especial
    socket.join( usuario.id );

    //limpiar cuando alguien se desconecta
    socket.on("disconnect", () => {
        chatMensajes.desconectarUsuario(usuario.id);
        io.emit("usuarios-activos", chatMensajes.usuarioArr );
    })

    socket.on("enviar-mensaje", async({uid, mensaje}, callback) => {
        try {
            if ( uid ) {
                const usuarioDB = await Usuario.findById( uid );
                if (usuarioDB) {
                   return socket.to( uid ).emit("mensaje-privado", {de: usuario.nombre, mensaje})
                }
            }

            chatMensajes.enviarMensaje( usuario.uid, usuario.nombre, mensaje);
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