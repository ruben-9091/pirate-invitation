# Invitación pirata 🏴‍☠️

Carta de invitación a un cumpleaños, interactiva y pensada para el móvil. Se abre como un sobre sellado con lacre y avanza por **5 capas** hasta confirmar la asistencia:

1. **Carta cerrada** — un sobre con sello de cera invita a abrirlo.
2. **Sello roto** — el sello se rompe, se abre el sobre y asoma la carta con «Estás invitado».
3. **Detalles** — nombre del capitán, edad, fecha, hora y lugar de la fiesta.
4. **Cuestionario** — nombre, asistencia, acompañantes y alergias o recado; al enviar, quedas registrado.
5. **Confirmación** — «¡Tripulación confirmada!» con resumen y botón para añadir al calendario.

Además incluye un panel de administración en `/admin` con la lista de confirmados, totales y exportación a CSV.

Mientras no hay base de datos configurada, las respuestas se guardan en el propio navegador (modo local), de modo que la invitación completa se puede probar sin conexión a ningún servicio. Si un invitado vuelve a abrir la invitación en el mismo navegador, retoma directamente su confirmación y puede modificarla.

## Tecnologías

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) + [Vite](https://vite.dev/)
- [Supabase](https://supabase.com/) como base de datos (fase 4)
- CSS puro con animaciones y variables de diseño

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

## Personalizar la invitación

Todos los datos de la fiesta (nombre del capitán, edad, fecha, hora, lugar y fecha real para el calendario) están en [`src/config/event.ts`](src/config/event.ts). Ahora mismo contiene los placeholders del diseño (`[NOMBRE]`, `[EDAD]`, `[FECHA]`, `[HORA]`, `[LUGAR]`).

## Estado del proyecto

| Fase | Contenido | Estado |
| ---- | --------- | ------ |
| 0 | Repositorio base y limpieza de la plantilla | ✅ |
| 1 | Capas 1 y 2: sobre, sello y apertura | ✅ |
| 2 | Capa 3: detalles de la invitación | ✅ |
| 3 | Capas 4 y 5: cuestionario y confirmación | ✅ |
| 4 | Supabase y panel de administración | ⏳ |
| 5 | Pulido, accesibilidad y publicación | ⏳ |

## Estructura

```text
public/                 Recursos estáticos (favicon)
src/
  components/           Piezas reutilizables: fondo marino, sobre, sello de cera, pergamino, emblema, iconos
  config/event.ts       Datos de la fiesta (único archivo a editar para personalizar)
  layers/               Pantallas de cada capa de la invitación
  lib/                  Lógica: confirmaciones (rsvp.ts) y enlace de calendario (calendar.ts)
  pages/                Página de la invitación y su máquina de estados
  index.css             Paleta, tipografías y estilos base
supabase/               Esquema SQL de la base de datos (fase 4)
```

## Variables de entorno

A partir de la fase 4 la app usa Supabase. Copia `.env.example` a `.env.local` y rellena tus credenciales. Los archivos `.env.local` nunca se suben al repositorio.

## Licencia

Proyecto personal. Todos los derechos reservados.
