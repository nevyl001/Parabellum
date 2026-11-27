# Parabellum · Retos de diciembre

Formulario público de inscripción. El panel privado en `/admin` permite consultar, filtrar y exportar registros. La clave del panel se configura en Vercel. Los datos se guardan en Supabase y cada inscripción genera un folio.

## 1. Prepara Supabase

Crea un proyecto en Supabase. En **SQL Editor**, pega y ejecuta el contenido de `supabase/schema.sql` una vez si la tabla todavía no existe. Luego ejecuta `supabase/002_resultados.sql` para habilitar la captura y clasificación. En el diálogo **Connect**, copia la URL del proyecto. En **Settings → API Keys**, obtén una clave secreta del backend (`sb_secret_…`). La clave `service_role` de proyectos anteriores también es compatible.

## 2. Sube el código a GitHub

Descomprime el ZIP y sube el **contenido** de la carpeta `parabellum-vercel` a la raíz de un repositorio nuevo, preferentemente privado. En esa raíz deben quedar `package.json`, `vercel.json`, `api/`, `src/` y `supabase/`. Conserva también `.gitignore` y `.env.example`.

## 3. Publícalo en Vercel

En Vercel, entra a **Add New → Project**, selecciona el repositorio y deja **Framework Preset** en **Other**. Agrega estas variables antes de pulsar **Deploy**.

| Variable | Valor |
| --- | --- |
| `SUPABASE_URL` | URL del proyecto de Supabase |
| `SUPABASE_SECRET_KEY` | Clave secreta de Supabase |
| `ADMIN_PASSWORD` | Clave de administración de hasta 128 caracteres |

Genera la clave del panel con tu gestor de contraseñas o con `openssl rand -hex 24`. Configura las variables en Vercel y cuida que sus valores se queden fuera del repositorio.

## 4. Verifica y comparte

Antes de enviar el enlace, haz una inscripción de prueba y abre `/admin` en el mismo dominio. Ingresa la clave, verifica que aparece el registro y prueba la descarga de CSV. Puedes borrar esa fila en el Table Editor de Supabase. Comparte la URL raíz de Vercel con los competidores y conserva la clave del panel para la organización.

Este proyecto empieza con una base de datos nueva. Los registros que pudieras haber capturado en Sites se exportan desde su panel de inscritos. El depósito se gestiona fuera de la plataforma.

## Captura y clasificación

En `/admin`, abre la lista y usa **Capturar** para cada folio. Winter ordena por visitas únicas entre el 7 y el 24 de diciembre y marca la meta a partir de 11. Bike ordena por calorías en 60 segundos y calcula lugares por categoría. 24/12 ordena a las tercias por burpees en una hora y marca su meta al llegar a 1,200. Las carreras individuales de 12 km se validan por separado. Los resultados iguales comparten lugar. Al guardar, la tabla se reordena en pantalla.

Si ya habías instalado el esquema inicial, ejecuta solamente `supabase/002_resultados.sql`. La migración conserva las inscripciones. Si agregas o cambias variables de entorno en Vercel, vuelve a desplegar en Producción.

## Páginas del evento

Comparte `/posiciones` para consultar cada reto. La tabla se actualiza cada 3 segundos mientras está visible. En `/coach` se usa la misma clave que en `/admin` y se capturan resultados por folio. Los teléfonos y los nombres de los integrantes de las tercias se consultan desde el panel autenticado.

## Contacto y fotos

Ejecuta `supabase/003_contacto_fotos.sql` antes de desplegar el código. Los registros nuevos requieren teléfono y correo de contacto. Los registros nuevos requieren una foto por atleta. En una tercia se requieren tres fotos, una por integrante. La migración conserva las inscripciones anteriores.

## Privacidad

La clasificación pública muestra el primer nombre y la inicial del último apellido del atleta, o el nombre de la tercia, junto con las fotos del reto, categoría, lugar y resultado. Los nombres completos, folios, teléfonos y correos se consultan con una sesión de coach. La clave del coach y la clave secreta de Supabase deben configurarse exclusivamente en Vercel.

## 24/12 Challenge

Si la tabla ya existe, ejecuta `supabase/004_carrera_individual.sql` antes de desplegar. Habilita las inscripciones individuales de 12 km y conserva los registros de tercias. El coach valida la carrera sin ordenar por tiempo y captura los burpees de las tercias en una clasificación separada.

Para habilitar **Cambiar foto** en el coach, ejecuta `supabase/005_edicion_fotos_coach.sql` antes de desplegar.

## Registro de varios retos y eliminación de atletas

Ejecuta `supabase/006_atletas_y_competencias.sql` después de las demás migraciones y despliega el código. Los atletas se identifican por correo normalizado. Un envío inscribe todos los retos seleccionados de forma atómica. Para inscribirse después a otros retos, se solicitan los mismos datos de contacto e identidad. Una tercia registra el correo y el teléfono de cada integrante para enlazar las participaciones.

Eliminar un atleta borra su perfil y sus participaciones de la base activa. Si integra una tercia, la inscripción de esa tercia también se elimina. Los perfiles de los otros atletas se conservan. Los integrantes de tercias históricas sin correo en la base no se vinculan automáticamente.
