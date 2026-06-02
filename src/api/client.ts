/*Centraliza la URL base de JSONPlaceholder y maneja errores HTTP de forma genérica.*/
export interface ApiError extends Error {
  status?: number;
}

const apiClient = async <T>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> => {
  const baseUrl = "https://jsonplaceholder.typicode.com";

  const response = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error: ApiError = new Error(
      `API Error: ${response.status} ${response.statusText}`,
    );
    error.status = response.status;
    throw error;
  }

  return response.json();
};

export default apiClient;

/*
Este archivo exporta una interfaz y un cliente HTTP genérico pensado para consumir una API REST desde un cliente TypeScript/React. La interfaz ApiError extiende Error añadiendo la propiedad opcional status para propagar el código HTTP cuando se lanza un error proveniente de la petición.

La función apiClient es genérica (<T>) y devuelve una Promise<T>. Construye la URL completa usando baseUrl y el endpoint recibido, y llama a fetch pasando options fusionadas con un encabezado por defecto "Content-Type": "application/json". La fusión usa spread, de modo que cualquier encabezado personalizado en options sobrescribirá el por defecto si tiene la misma clave.

Si la respuesta HTTP no es OK (response.ok es false), crea un Error, le asigna status y lo lanza como ApiError. Esto permite a quien usa apiClient distinguir errores de red/API por su código HTTP. Si la respuesta es OK, se devuelve response.json() (la promesa del cuerpo ya parseado a JSON).

Gotchas y mejoras recomendadas breves: response.json() devuelve Promise<any>, por lo que TypeScript no valida que el JSON cumpla T; una opción es const data = await response.json() as T para una conversión explícita y manejo de errores de parseo. La fusión de headers con spread puede fallar si options.headers es una instancia de Headers (no un objeto plano); normalizar a HeadersInit o usar new Headers() evita sorpresas. También conviene manejar errores de red (fetch lanza en fallos de red), errores de parseo JSON, y considerar AbortController para timeouts/cancelaciones.

*/
