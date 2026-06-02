import { QueryClient } from "@tanstack/react-query";
import type { ApiError } from "../api/client.ts";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 10,
      // 2. Tipamos el error con la interfaz creada en lugar de 'any'
      retry: (failureCount, error: ApiError) => {
        // Evita reintentar si el error es del cliente (4xx)
        if (error.status && error.status >= 400 && error.status < 500) {
          return false;
        }
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
  },
});

/*
Este fragmento crea una instancia de QueryClient de React Query y configura opciones por defecto para todas las queries mediante defaultOptions.queries, centralizando el comportamiento de caché y reintentos.

staleTime: 1000 * 60 * 5 y gcTime: 1000 * 60 * 10 están en milisegundos: la primera indica que los datos se consideran frescos durante 5 minutos (no se volverán a buscar inmediatamente) y la segunda que la entrada en caché se elimina del memory cache después de 10 minutos si no hay suscriptores.

La opción retry es una función tipada como (failureCount, error: ApiError) => boolean que decide si reintentar una petición fallida. La lógica evita reintentos para errores de cliente (códigos HTTP 4xx) comprobando error.status y devuelve false en ese caso; para otros errores permite hasta 2 intentos (failureCount < 2).

refetchOnWindowFocus: false desactiva la revalidación automática cuando la ventana recupera el foco, dando control manual sobre cuándo volver a obtener datos y evitando solicitudes inesperadas al cambiar de pestaña.

Gotchas y mejoras: asegurarse de que ApiError refleje la forma real de errores en tiempo de ejecución (p. ej. errores de red pueden no tener status), usar comprobaciones seguras (error?.status) y considerar declarar constantes o helpers para las duraciones para mejorar legibilidad. También verificar que la firma de retry coincide con la versión de React Query usada (puede aceptar boolean | number).
*/
