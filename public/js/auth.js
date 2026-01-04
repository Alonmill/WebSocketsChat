const miFomulario = document.querySelector("#miFomulario");


miFomulario.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = {};
    for(let element of miFomulario.elements) {
        if ( element.name.length > 0 ) {
            formData[element.name] = element.value;
        }
    }

    fetch("/api/auth/login", {
        method: "POST",  // ese endpoint es post
        body: JSON.stringify(formData, null, 2),  //el correo y password
        headers: {"Content-Type": "application/json"}  //en mi body la informacion se pasa como json
    }).then(data => data.json()).then(({token, msg}) => {
        if (msg) {
            return console.error(msg);
        }

        localStorage.setItem("token", token);
        window.location = "chat.html";
    }).catch(console.log)
})


function handleCredentialResponse(response) {
            //GOOGLE TOKEN ES CONOCIDO COMO:   ID_TOKEN
            // console.log("id token:", response.credential);

            fetch("http://localhost:8080/api/auth/google", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({id_token: response.credential})
            }).then( res => res.json())
              .then(({ token }) => {
                console.log("Nuestro server", token)
                localStorage.setItem("token", token);
                window.location = "chat.html";
            })
              .catch( console.log )
}

        const button = document.getElementById("google_signout");
        button.onclick = () => {
            console.log( google.accounts.id);
            google.accounts.id.disableAutoSelect();

            google.accounts.id.revoke( localStorage.getItem("email"), done=> {
                localStorage.clear();
                location.reload()
            });

}