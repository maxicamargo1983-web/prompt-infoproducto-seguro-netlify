# Guía de configuración manual en Netlify: Rodilla Firme

Estado: **construida y probada en local. NO desplegada.** Falta tu participación en estos pasos (en orden):

1. Iniciar sesión en Netlify y crear (o elegir) el proyecto, con esta carpeta `app/` como base (build: `npm run build`, publicar: `dist`).
2. **Project configuration → Identity**: habilitar Identity.
3. Registro: abierto (recomendado para esta demo) o por invitación.
4. **Identity → External providers**: habilitar **Google** y completar el consentimiento.
5. **Project configuration → General → Visitor access**: `Production visibility: Public`. Los previews pueden quedar Privados. Si producción queda privada, los hooks de Identity no llegan.
6. Revisar `Usage & billing` y autorizar **un** deploy productivo (el costo se informa antes).
7. Pasar un correo comprador y un correo de control (sin compra). Nunca contraseñas ni tokens.

## Qué hace cada pieza
- Google confirma quién es la persona. El servidor confirma si existe una compra (Netlify Blobs). El rol `buyer` representa el permiso. Netlify bloquea el archivo antes de entregarlo.
- `register-demo-purchase`: guarda el derecho de compra (clave SHA-256 del correo). Producto, precio y moneda los fija el servidor.
- `identity-login` / `identity-signup`: nombres reservados; agregan `buyer` solo si hay derecho activo.
- `public/_redirects`: reglas `Role=buyer` + fallback a `/login.html` para `/portal.html`, `/portal`, `/portal/` y `/portal-assets/*`.

## Demo vs. producción real
Este checkout es **DEMO**: no cobra. Para cobro real hace falta un proveedor de pago, credenciales en variables seguras y un webhook verificable que registre el derecho. Un redirect o `success=true` jamás concede acceso.

## Límites honestos
- Evita que un visitante no autorizado reciba los archivos; no impide que un comprador copie o comparta lo que recibió.
- El quiz es orientativo y no reemplaza una evaluación médica; las respuestas de alarma derivan a consulta.
- Pendiente de decisión tuya: migrar luego a la sintaxis nueva de hooks (`eventSubscriptions`) sería una prueba separada, con autorización propia.

## Reset para repetir la prueba (sin borrar usuarios ni datos ajenos)
Borrar únicamente la clave `rodilla-firme/<sha256 del correo de prueba>` del store `entitlements` y, en Identity, quitar el rol `buyer` solo de la cuenta de prueba (o eliminar esa cuenta). No tocar otros usuarios.

## Verificación local (16/12/2026)
`npm test`: 14/14 · `npm run build`: ok · humo del quiz en navegador headless: ok. Costos: sin verificar aún (se consultan antes del deploy).
