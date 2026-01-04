//Referencias HTML
const txtUid = document.querySelector("#txtUid")
const txtMensaje = document.querySelector("#txtMensaje")
const ulUsuarios = document.querySelector("#ulUsuarios")
const ulMensaje = document.querySelector("#ulMensaje")
const btnSalir = document.querySelector("#btnSalir")

let usuario = null;
let socket = null;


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

    socket.on("mensaje-privado", (payload) => {
        console.log(payload)
    })
}

const dibujarMensajes = (mensajes) => {
    let mensajeHtml = "";
    mensajes.forEach(({mensaje, nombre}) => {
        mensajeHtml += 
        `<li>
            <p>
                <span class="text-primary">${nombre}:</span>
                <span">${mensaje}</span>
            </p>
        </li>`
    })

    ulMensaje.innerHTML = mensajeHtml;
}

const dibujarUsuario = (usuarios) => {
    let usersHtml = "";
    usuarios.forEach( user => {
        usersHtml += 
        `<li>
            <p>
                <h5 class="text-success">${user.nombre}</h5>
                <span class="fs-6 text-muted">${user.uid}</span>
            </p>
        </li>`
    });

    ulUsuarios.innerHTML = usersHtml;
}

txtMensaje.addEventListener("keyup", ({keyCode}) => {
   const mensaje = txtMensaje.value.trim()
   const uid = txtUid.value.trim()

   if( keyCode !== 13 || mensaje.length === 0 ) return; 
    
   
    socket.emit("enviar-mensaje", {mensaje, uid}, (info) => {
        if ( info ) alert(info);
    });

    txtMensaje.value = "";
    txtUid.value = "";
})

btnSalir.addEventListener("click", () => {
    window.location = "index.html";
})



const main = async() => {
    await validarJWT();
}

main();


