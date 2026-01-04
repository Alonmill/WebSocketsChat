const {OAuth2Client} = require('google-auth-library');

const client = new OAuth2Client( process.env.GOOGLE_CLIENT_ID, );

async function verify( token = "") {
    
  const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,  
  });
  const { name, picture, email} = ticket.getPayload();
 
  return {
    nombre: name,
    imagen: picture,
    correo: email
  }

}
verify().catch(console.error);

module.exports = {
    verify,
}