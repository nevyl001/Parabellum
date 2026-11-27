# Parabellum · Retos de diciembre

Formulario público de inscripción. El panel privado en `/admin` permite consultar, filtrar y exportar registros. La clave del panel se configura en Vercel. Los datos se guardan en Supabase y cada inscripción genera un folio.

## 1. Prepara Supabase

Crea un proyecto en Supabase. En **SQL Editor**, pega y ejecuta el contenido de `supabase/schema.sql` una vez. En el diálogo **Connect**, copia la URL del proyecto. En **Settings → API Keys**, obtén una clave secreta del backend (`sb_secret_…`). La clave `service_role` de proyectos anteriores también es compatible.

## 2. Sube el código a GitHub

Descomprime el ZIP y sube el **contenido** de la carpeta `parabellum-vercel` a la raíz de un repositorio nuevo, preferentemente privado. En esa raíz deben quedar `package.json`, `vercel.json`, `api/`, `src/` y `supabase/`. Conserva también `.gitignore` y `.env.example`.

## 3. Publícalo en Vercel

En Vercel, entra a **Add New → Project**, selecciona el repositorio y deja **Framework Preset** en **Other**. Agrega estas variables antes de pulsar **Deploy**.

| Variable | Valor |
| --- | --- |
| `SUPABASE_URL` | URL del proyecto de Supabase |
| `SUPABASE_SECRET_KEY` | Clave secreta de Supabase |
| `ADMIN_PASSWORD` | Clave de administración de 24 a 128 caracteres |

Genera la clave del panel con tu gestor de contraseñas o con `openssl rand -hex 24`. Configura las variables en Vercel y cuida que sus valores se queden fuera del repositorio.

## 4. Verifica y comparte

Antes de enviar el enlace, haz una inscripción de prueba y abre `/admin` en el mismo dominio. Ingresa la clave, verifica que aparece el registro y prueba la descarga de CSV. Puedes borrar esa fila en el Table Editor de Supabase. Comparte la URL raíz de Vercel con los competidores y conserva la clave del panel para la organización.

Este proyecto empieza con una base de datos nueva. Los registros que pudieras haber capturado en Sites se exportan desde su panel de inscritos. El depósito se gestiona fuera de la plataforma.
