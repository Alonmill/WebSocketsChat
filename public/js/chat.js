
//Referencias HTML
const txtMensaje = document.querySelector("#txtMensaje")
const ulUsuarios = document.querySelector("#ulUsuarios")
const ulMensaje = document.querySelector("#ulMensaje")
const btnSalir = document.querySelector("#btnSalir")
const chatCompleto = document.querySelector("#chatCompleto")
const chatPrivado = document.querySelector("#chatPrivado")
const ulUsuariosChatPrivado = document.querySelector("#usuarios-chat-privado");

let usuario = null;
let socket = null;
let usuarioPrivadoActivo = null;
let usuarioPrivadoNombre = null;
let usuarioPrivadoImg = null;
const claveLocalPriv = "chat_privado";
const claveLocalCompl = "chat_completo";

let estadoChat = "completo";
const mensajesTipo = {
    completo: [],
    usuariosChatprivado: [],
    privado: {}
}

const cargarDesdeLocalStoragePrivado = () =>{
    const data  = localStorage.getItem(claveLocalPriv);
    if( !data ) return
    mensajesTipo.privado = JSON.parse(data);
}

const cargarDesdeLocalStorageCompleto = () => {
    const data = localStorage.getItem(claveLocalCompl);
    if ( !data ) return;

    mensajesTipo.completo = JSON.parse(data);
}

cargarDesdeLocalStoragePrivado();
cargarDesdeLocalStorageCompleto();

const guardarLocalStoragePrivado = () => {
    localStorage.setItem(claveLocalPriv, JSON.stringify(mensajesTipo.privado));
}

const guardarLocalStorageCompleto = () => {
    localStorage.setItem(claveLocalCompl, JSON.stringify(mensajesTipo.completo));
}

const validarJWT = async() => {
    const token = localStorage.getItem("token") || "";
    if (token.length < 10) {
        window.location = "index.html";
        throw new Error("no hay token en el servidor");
    }

    const respuesta = await fetch( "/api/auth/", {
        //le estoy mandando el token de mi usuario autenicado en la web
        headers: {"x-token": token}
    })

    const { usuarioAutenticado, token: tokenDB } = await respuesta.json();
    localStorage.setItem("token", tokenDB);
    usuario = usuarioAutenticado
    document.title = usuario.nombre;

    await conectarSocket()
}

const conectarSocket = async() => {
    socket = io({
        "extraHeaders": {
            "x-token": localStorage.getItem("token")
        }
    });

    socket.on("connect", () => {
        console.log("Sockets online")
    })

    socket.on("disconnect", () => {
        console.log("Sockets offline")
    })

    socket.on("recibir-mensaje",dibujarMensajes)

    socket.on("usuarios-activos", dibujarUsuario)

    socket.on("usuarios-activos-chatPrivado", (usuarios) => {
        mensajesTipo.usuariosChatprivado.length = 0;
        mensajesTipo.usuariosChatprivado.push(...usuarios);

        if (estadoChat === "privado") {
            renderMensaje("privado")
        }
    });

    socket.on("mensaje-privado", (mensaje) => {
        guardarMensajePrivado(mensaje);

        if ( estadoChat === "privado" ) {
            renderMensaje("privado");
        }
    })
    
}

const guardarMensajePrivado = (mensajes) => {
    const mensaje = mensajes;
    const clave = usuario.uid === mensaje.de.id ? mensaje.para.uid : mensaje.de.id;

    if( !mensajesTipo.privado[clave]) {
        mensajesTipo.privado[clave] = {
            usuario: {
                nombre: usuario.uid === mensaje.de.id ? mensaje.para.nombre : mensaje.de.nombre,
                img: usuario.uid === mensaje.de.id ? mensaje.para.img : mensaje.img
            },
            mensajes: []
        }
    }

    mensajesTipo.privado[clave].mensajes.push({mensaje: mensaje.mensaje, de: mensaje.de.id})
    guardarLocalStoragePrivado();
    const ultimos10Msg = mensajesTipo.privado[clave].mensajes;
    if ( ultimos10Msg.length > 10) {
        ultimos10Msg.splice(0, ultimos10Msg.length - 10)
    }

}

const dibujarMensajes = (mensajes) => {
        mensajesTipo.completo = mensajes;
        guardarLocalStorageCompleto();
        if (estadoChat === "completo") {
            renderMensaje("completo");
        }  
}


const renderMensaje = (tipo) => {
    ulMensaje.innerHTML = "";
    ulUsuariosChatPrivado.innerHTML = "";

    if (tipo === "completo") {
        
        mensajesTipo["completo"].forEach(elem => {
             const li = document.createElement("li")
            const img = document.createElement("img");
            const nombre = document.createElement("span");
            const msg = document.createElement("span");
    
            img.src = elem.img;
            img.className = "imgMsg";
            nombre.textContent = tipo === "completo" ? elem.nombre + ":" : elem.de.nombre + ":";
            nombre.className = "nombreMsg"
            msg.textContent = elem.mensaje;
            msg.className = "chatMsg"
        
            if (elem.uid === usuario.uid) {
                li.classList.add("mio");
                img.style.display = "none";
            }
    
            li.appendChild(img);
            li.appendChild(nombre);
            li.appendChild(msg);
    
            ulMensaje.appendChild(li);
        })
    } else if ( tipo === "privado") {
        const conversacion = mensajesTipo.privado[usuarioPrivadoActivo];
        if (!conversacion) return;

        conversacion.mensajes.forEach(msg => {
            const li = document.createElement("li");

            const nombre = document.createElement("span");
            nombre.textContent = usuario.uid === msg.de ? "Yo" : conversacion.usuario.nombre + ":"
            nombre.className = "nombreMsg";
            const img = document.createElement("img");
            img.src = conversacion.usuario.img;
            img.className = "imgMsg"

            const texto = document.createElement("span");
            texto.textContent = msg.mensaje;

            if (msg.de === usuario.uid) {
                li.classList.add("mio");
                img.style.display = "none"
            }

            li.appendChild(img);
            li.appendChild(nombre);
            li.appendChild(texto);

            ulMensaje.appendChild(li)
        })


    } else if (tipo === "usuariosChatprivado") {
        mensajesTipo.usuariosChatprivado.forEach(elem => {
            const li = document.createElement("li");
            const img = document.createElement("img");
            img.src =  elem.img;
            img.className = "avatarPrivado";
            const nombre = document.createElement("span")
            nombre.textContent = elem.nombre;

            li.appendChild(img);
            li.appendChild(nombre);

            ulUsuariosChatPrivado.appendChild(li);

            li.addEventListener("click", async() => {
                usuarioPrivadoActivo = elem.uid;
                usuarioPrivadoNombre = elem.nombre;
                usuarioPrivadoImg = elem.img

                estadoChat = "privado";
                if ( mensajesTipo.privado[usuarioPrivadoActivo] ) {
                    renderMensaje("privado");
                }
            })
        })
    } else {
        console.log("no se encontro el tipo de mensaje")
    }
    
}


const dibujarUsuario = (usuarios) => {
    ulUsuarios.innerHTML = "";
    usuarios.forEach( user => {
        const li = document.createElement("li")
        const img = document.createElement("img")
        img.src =  user.img;
        img.className = "avatar";

        const nombre = document.createElement("span")
        nombre.textContent = user.nombre

        const uid = document.createElement("small")
         uid.textContent = user.uid;
        

        li.appendChild(img);
        li.appendChild(nombre)
        li.appendChild(uid)

        ulUsuarios.appendChild(li)
    });
}


txtMensaje.addEventListener("keyup", ({keyCode}) => {
    const msgValue = txtMensaje.value.trim()

   if( keyCode !== 13 || msgValue.length === 0 ) return; 
    
   if ( !estadoChat === "completo" && !usuarioPrivadoActivo) {
    alert("Seleccione un usuario para chatear");
    return
   }

   const mensaje = {
    de: {
        nombre: usuario.nombre,
        id: usuario.uid
    },
    para: {
        nombre: usuarioPrivadoNombre,
        uid: usuarioPrivadoActivo,
        img: usuarioPrivadoImg
    },
    mensaje: msgValue,
    tipo: "privado",
    img: usuario.img
   }

   guardarMensajePrivado(mensaje)
   if ( estadoChat === "privado" && usuarioPrivadoActivo) {
       renderMensaje("privado")
   }

   if ( estadoChat === "completo") {
        usuarioPrivadoActivo = null;
   }

    socket.emit("enviar-mensaje", mensaje, (info) => {
        if ( info ) alert(info);
    });

    txtMensaje.value = "";
})


btnSalir.addEventListener("click", () => {
    window.location = "index.html";
})

chatCompleto.addEventListener("click", () => {
    estadoChat = "completo";
    usuarioPrivadoActivo = null
    renderMensaje("completo")
})

chatPrivado.addEventListener("click", () => {
   estadoChat = "privado";
   renderMensaje("usuariosChatprivado")

})

const main = async() => {
    await validarJWT();
}

main();


