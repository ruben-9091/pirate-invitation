# Invitación pirata 🏴‍☠️

Carta de invitación a un cumpleaños, interactiva y pensada para el móvil. Se abre como un sobre sellado con lacre y avanza por **5 capas** hasta confirmar la asistencia:

1. **Carta cerrada** — un sobre con sello de cera invita a abrirlo.
2. **Sello roto** — el sello se rompe, se abre el sobre y asoma la carta con «Estás invitado».
3. **Detalles** — nombre del capitán, edad, fecha, hora y lugar de la fiesta.
4. **Cuestionario** — nombre, asistencia, acompañantes y alergias o recado; al enviar, quedas registrado.
5. **Confirmación** — «¡Tripulación confirmada!» con resumen y botón para añadir al calendario.

Además incluye un panel de administración en `/admin` con la lista de confirmados y ausentes, totales, búsqueda, exportación a CSV y borrado de respuestas.

## Tecnologías

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) + [Vite](https://vite.dev/)
- [React Router](https://reactrouter.com/) para las rutas `/` y `/admin`
- [Supabase](https://supabase.com/) (Postgres + Auth + Realtime) como base de datos
- CSS puro con animaciones y variables de diseño
- Fondo de océano animado con WebGL2 ([GradientWaves de React Bits](https://reactbits.dev/), adaptado a TypeScript) en toda la invitación, incluido el sobre; el panel `/admin` conserva el mar CSS original

## Puesta en marcha

```bash
npm install
npm run dev
```

Otros comandos:

```bash
npm run build   # comprobación de tipos + build de producción
npm run lint    # ESLint
npm run preview # sirve la build de producción
```

Sin configurar Supabase, la app funciona en **modo local**: las respuestas se guardan en el navegador (localStorage). Así se puede probar la invitación completa y el panel `/admin` sin crear ninguna cuenta.

## Personalizar la invitación

Todos los datos de la fiesta (nombre del capitán, edad, fecha, hora, lugar y fecha real para el calendario) están en [`src/config/event.ts`](src/config/event.ts). Ahora mismo contiene los placeholders del diseño (`[NOMBRE]`, `[EDAD]`, `[FECHA]`, `[HORA]`, `[LUGAR]`).

## Conectar Supabase (recibir las respuestas de verdad)

El plan gratuito de Supabase es más que suficiente. Pasos, una sola vez:

1. **Crear el proyecto** en [supabase.com](https://supabase.com/) (región europea, por ejemplo Frankfurt).
2. **Crear la base de datos**: en el proyecto, abre *SQL Editor → New query*, pega todo el contenido de [`supabase/schema.sql`](supabase/schema.sql) y pulsa *Run*. El script se puede repetir sin miedo.
3. **Activar el acceso con correo y cerrar el registro público**: en *Authentication → Sign In / Providers → Email*, deja activado **Enable Email provider** y desactiva **Allow new users to sign up**. El panel es solo para el capitán; nadie más debe poder crearse una cuenta.
4. **Crear tu usuario de administración**: en *Authentication → Users → Add user → Create new user*, pon tu correo y una contraseña, y marca **Auto Confirm User**.
5. **Copiar las credenciales**: en *Project Settings → API*, copia la **Project URL** y la clave **anon public**.
6. **Configurar la app**: copia `.env.example` a `.env.local` y rellena las dos variables:

   ```bash
   VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
   VITE_SUPABASE_ANON_KEY=tu-clave-anon-publica
   ```

   La URL es solo la del proyecto (`https://<ref>.supabase.co`), **sin** `/rest/v1/` al final.

7. **Reiniciar** `npm run dev` (o volver a desplegar). En `/admin` aparecerá el formulario de acceso y las respuestas llegarán en tiempo real.

> La clave `anon` es pública a propósito: no da acceso a leer ni borrar respuestas. Los invitados solo pueden crear o modificar su propia respuesta a través de dos funciones del esquema (`create_rsvp` / `update_rsvp`), y para modificar necesitan el `edit_token` secreto que reciben al confirmar. El panel exige sesión de administrador para listar y borrar.

### Cómo funciona el esquema

- Tabla `public.rsvps`: `id`, `edit_token`, `name`, `attending`, `companions_count`, `companion_names`, `notes`, `created_at`, `updated_at`.
- RLS activado: `anon` no tiene permisos sobre la tabla; `authenticated` solo puede leer (sin `edit_token`) y borrar.
- `create_rsvp(...)` y `update_rsvp(...)`: funciones `SECURITY DEFINER` que validan y limpian los datos y devuelven la fila creada/editada.
- La tabla está añadida a la publicación `supabase_realtime` para que el panel se actualice al instante. Si el tiempo real no estuviera disponible, el panel también recarga con el botón *Actualizar* y al volver a la pestaña.

### Probar el panel en modo local

Sin `.env.local`, abre `http://localhost:5173/admin`: verás las mismas funciones (totales, filtros, búsqueda, CSV, borrado) alimentadas por las respuestas guardadas en ese navegador. Si confirmas una invitación en otra pestaña, el panel se actualiza solo.

## Panel de administración (`/admin`)

- Acceso con correo y contraseña (Supabase Auth) cuando hay backend; en modo local entra directamente.
- Totales: confirmados (grupos), personas en total contando acompañantes y respuestas de «no asisto».
- Filtros *Todas / Sí / No* y buscador por nombre o acompañante (sin distinguir mayúsculas ni acentos).
- Lista de respuestas con acompañantes, alergias o recado y fecha de envío.
- **Exportar CSV** de todas las respuestas (UTF-8 con BOM y separador `;`, se abre directamente en Excel; las celdas que empiezan por `=`, `+`, `-` o `@` se neutralizan).
- Borrado de una respuesta con confirmación en línea.
- Tiempo real con Supabase Realtime y actualización al volver a la pestaña.

## Estado del proyecto

| Fase | Contenido | Estado |
| ---- | --------- | ------ |
| 0 | Repositorio base y limpieza de la plantilla | ✅ |
| 1 | Capas 1 y 2: sobre, sello y apertura | ✅ |
| 2 | Capa 3: detalles de la invitación | ✅ |
| 3 | Capas 4 y 5: cuestionario y confirmación | ✅ |
| 4 | Supabase y panel de administración | ✅ |
| 5 | Pulido, accesibilidad y publicación | ⏳ |

## Estructura

```text
public/                 Recursos estáticos (favicon)
src/
  assets/               Imágenes: sello de la calavera (PNG transparente) y mapa del tesoro (WebP)
  components/           Piezas reutilizables: mar del sobre, océano WebGL (GradientWaves/OceanBackground), sobre, sello, pergamino, emblema, iconos
  config/event.ts       Datos de la fiesta (único archivo a editar para personalizar)
  layers/               Pantallas de cada capa de la invitación
  lib/                  Lógica: confirmaciones (rsvp.ts), Supabase (supabase.ts) y calendario (calendar.ts)
  pages/                Invitación (/), panel de administración (/admin) y sus estilos
  index.css             Paleta, tipografías y estilos base
supabase/schema.sql     Tabla, seguridad y funciones de la base de datos
```

## Variables de entorno

Copia `.env.example` a `.env.local` y rellena `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. Los archivos `.env.local` nunca se suben al repositorio; si no existen, la app usa el modo local.

## Despliegue en Vercel

1. Importa el repositorio en Vercel (framework **Vite**, build `npm run build` y salida `dist`).
2. En *Settings → Environment Variables*, añade para **Production** (y **Preview** si quieres):
   - `VITE_SUPABASE_URL=https://<ref>.supabase.co` (sin `/rest/v1/`)
   - `VITE_SUPABASE_ANON_KEY=<clave anon pública>`
3. Si las añades después de un despliegue, haz **Redeploy**: las variables solo entran en las builds nuevas.
4. [`vercel.json`](vercel.json) reescribe cualquier ruta a `index.html` para que `/admin` funcione también al recargar o entrar directamente.
5. Comprueba que la web publicada guarda las respuestas en Supabase y que `/admin` pide el inicio de sesión. El invitado que haya confirmado antes de configurar las variables habrá guardado su respuesta solo en su navegador y tendrá que volver a enviarla.

## Licencia

Proyecto personal. Todos los derechos reservados.
