# ADT Pulse

Arme, desarme y supervise su alarma ADT y sus sensores desde Gladys, a través del portal en la nube ADT Pulse (Estados Unidos y Canadá).

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **ADT Pulse** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abra la pestaña **Configuración** e introduzca el usuario y la contraseña de su cuenta ADT Pulse, elija el portal (Estados Unidos o Canadá) y el intervalo de actualización (60 s por defecto, 30 s como mínimo). Guarde y use **Probar la conexión**: la integración indica cuántos sensores ha encontrado. ADT Pulse no tiene API oficial: la integración lee el portal web y puede dejar de funcionar si ADT lo cambia.

## Uso

Abra la pestaña **Descubrimiento** y añada los dispositivos: la **alarma ADT** (modo 1 = desarmada, 2 = armada en casa, 3 = armada ausente, modificable) y un dispositivo de solo lectura por sensor (puerta, ventana, movimiento, humo).

## Escenas y paneles

- Disparadores: **Modo de la alarma cambiado**, **Alarma activada**, **Estado de un sensor cambiado** (filtro por sensor y estado). Solo se activan ante cambios, no en la primera lectura tras un arranque.
- Acciones: **Cambiar el modo de la alarma** (desarmada, en casa, ausente; devuelve el modo resultante y un indicador de éxito) y **Actualizar el estado de la alarma**. Cambiar el modo desde una escena no activa ningún disparador, para evitar bucles.
- Widget **Alarma**: modo actual, sensores abiertos o activos y botones Armar (ausente), Armar (en casa) y Desarmar. ADT rechaza armar con un sensor abierto.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-adt-pulse/issues).
