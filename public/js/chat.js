//Referencias HTML
const txtMensaje = document.querySelector("#txtMensaje")
const ulUsuarios = document.querySelector("#ulUsuarios")
const ulMensaje = document.querySelector("#ulMensaje")
const btnSalir = document.querySelector("#btnSalir")
const chatCompleto = document.querySelector("#chatCompleto")
const chatPrivado = document.querySelector("#chatPrivado")
const ulUsuariosChatPrivado = document.querySelector("#usuarios-chat-privado");
const todosLosUsuarios = document.querySelector("#todosLosUsuarios");
const ultodosUsuarios = document.querySelector("#todos-usuarios");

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
    privado: {},
    todosUsuarios: []
}

const cargarMensajesCompletosDesdeBackend = async() => {

    try {
        const token = localStorage.getItem("token");
    
        const respuesta = await fetch("/api/chat/general", {
            headers: {
                "x-token": token
            }
        });
    
        const { mensajes } = await respuesta.json();
    
        mensajes.forEach(m => {
            mensajesTipo.completo.push({
                uid: m.de.uid,
                nombre: m.de.nombre,
                img: m.de.img,
                mensaje: m.mensaje
            })
        })

        renderMensaje("completo")
        
    } catch (error) {
        console.error("Error cargando mensajes", error);
    }
}

mensajesTipo.completo = []
cargarMensajesCompletosDesdeBackend()


const cargarMensajesPrivadosDesdeBackend = async() => {
    const token = localStorage.getItem("token") || "";

    try {
        const respuesta = await fetch(`/api/chat/privado/${usuarioPrivadoActivo}`, {
            headers: {
                "x-token": token
            }
        })
    
        const {mensajes} = await respuesta.json();
    
        const clave = usuarioPrivadoActivo;
    
        if ( !mensajesTipo.privado[clave] ) {
            mensajesTipo.privado[clave] = {
                usuario: {
                    nombre: usuarioPrivadoNombre,
                    img: usuarioPrivadoImg
                },
                mensajes: []
            }
        }
    
        mensajesTipo.privado[clave].mensajes = [];
    
        mensajes.forEach(m => {
            mensajesTipo.privado[clave].mensajes.push({
                mensaje: m.mensaje,
                de: m.de.uid
            })
        })
    
        renderMensaje("privado");
        
    } catch (error) {
        console.error("Error cargando mensajes", error);
    }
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

    socket.on("recibir-mensaje", (mensajes) => {
         mensajesTipo.completo.push(mensajes);

         if (estadoChat === "completo") {
            renderMensaje("completo")
         }
    })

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
       console.log("Conversacion no inicializada", clave);
       return;
    }

    mensajesTipo.privado[clave].mensajes.push({mensaje: mensaje.mensaje, de: mensaje.de.id})
}

const listadoDeUsuarios = async() => {
    const token = localStorage.getItem("token");

    const respuesta = await fetch("/api/chat/", {
        headers: {
            "x-token": token
        }
    })

    const {usuarios} = await respuesta.json();

    usuarios.forEach(u => {
        mensajesTipo.todosUsuarios.push(u)
    })

    renderMensaje("todosUsuarios");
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

        if ( !conversacion.mensajes.length) {
            ulMensaje.innerHTML = `
                <li style="text-align:center; color:#888; margin-top:20px">
                    No hay mensajes aún. Escribe el primero 👋
                </li>
            `;
            return  
        }
        const fragment = document.createDocumentFragment();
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

            li.append(img, nombre, texto);
            fragment.appendChild(li);
        })
        ulMensaje.appendChild(fragment)
        ulMensaje.scrollTop = ulMensaje.scrollHeight;


    } else if (tipo === "usuariosChatprivado" || tipo === "todosUsuarios") {
        mensajesTipo[tipo].forEach(elem => {
                const li = document.createElement("li");
                
                const img = document.createElement("img");
                img.src =  elem.img || "../assets/no-imagen.jpeg";
                img.className = "avatarPrivado";

                const info = document.createElement("div")

                const nombre = document.createElement("span")
                nombre.textContent = elem.nombre;

                info.appendChild(nombre)
                if(tipo === "todosUsuarios") {
                    const mensaje = document.createElement("small");
                    mensaje.textContent = elem.ultimoMensaje || " ";
                    mensaje.className = "ultimo-msg"
                    info.appendChild(mensaje);
                }
    
                li.appendChild(img);
                li.appendChild(info)
    
                ulUsuariosChatPrivado.appendChild(li);
                


            li.addEventListener("click", () => {
                usuarioPrivadoActivo = elem.uid;
                usuarioPrivadoNombre = elem.nombre;
                usuarioPrivadoImg = elem.img

                estadoChat = "privado";

                if (mensajesTipo.privado[usuarioPrivadoActivo]?.mensajes.length) {
                    renderMensaje("privado");
                    return;
                }
                ulMensaje.innerHTML = "<p>Cargando mensajes...</p>";

                cargarMensajesPrivadosDesdeBackend();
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
    usuarioPrivadoActivo = null;
    mensajesTipo.completo = [];
    cargarMensajesCompletosDesdeBackend();
})

chatPrivado.addEventListener("click", () => {
   estadoChat = "privado";
   renderMensaje("usuariosChatprivado")
})

todosLosUsuarios.addEventListener("click", () => {
    mensajesTipo.todosUsuarios = []
    listadoDeUsuarios()
})

const main = async() => {
    await validarJWT();
}

main();


