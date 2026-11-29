# Copia de seguridad cifrada

`island-creative-studio-privado.tgz.enc` contiene la copia completa del proyecto
(incluidos los documentos internos y el motor ae-motion), cifrada con AES-256.
Solo se puede abrir con la contraseña del propietario.

## Abrirla

macOS (Terminal) o Windows (Git Bash):

```bash
openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -in island-creative-studio-privado.tgz.enc -out island-creative-studio-privado.tgz
mkdir island-creative-studio && tar -xzf island-creative-studio-privado.tgz -C island-creative-studio
```

Te pedirá la contraseña. Después sigue `RECUPERACION.md` desde el paso 4.
