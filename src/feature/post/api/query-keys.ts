//Previene strings sueltos garantizando consistencia total en invalidaciones de caché.

export const queryKeys = {
  all: ["posts"] as const,
  lists: () => [...queryKeys.all, "list"] as const,
  list: (userId?: number) => [...queryKeys.lists(), { userId }] as const,
  details: () => [...queryKeys.all, "details"] as const,
  detail: (id: number) => [...queryKeys.details(), id] as const,
};

/*
Este objeto `queryKeys` define una forma centralizada y tipada de construir las claves de cache para consultas, típicamente usadas con librerías como `react-query`.

La propiedad `all` es la raíz: `["posts"] as const` crea un arreglo de solo lectura con el literal `"posts"`, lo que evita que se use un string suelto en otras partes del código.

Las funciones `lists` y `details` generan subclaves a partir de esa raíz. `lists()` devuelve `["posts", "list"]` y `details()` devuelve `["posts", "details"]`. Al usar spread sobre `queryKeys.all`, el código asegura que ambas ramas compartan exactamente la misma base.

Las funciones `list(userId?)` y `detail(id)` añaden parámetros dinámicos:
- `list(userId?: number)` construye `["posts", "list", { userId }]`. Incluir el objeto `{ userId }` permite distinguir diferentes listas por usuario sin perder consistencia en el tipo de clave.
- `detail(id: number)` construye `["posts", "details", id]`, una clave específica para un detalle de post.

El comentario en español resume bien la intención: evita el uso de strings sueltos y garantiza consistencia total cuando se invalidan cachés. Gracias a `as const`, cada clave se mantiene como tupla literal, lo que da seguridad de tipos y evita problemas sutiles durante las invalidaciones y el re-fetch.
*/
