//Implementa los hooks de lectura (Queries) y de mutación con actualización optimista para una UX ultra rápida.

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "./query-keys";
import type { CreatePostInput, PatchPostInput, Post } from "../types/index";
import apiClient from "../../../api/client";

type CreatePostContext = {
  previousLists: [readonly unknown[], Post[] | undefined][];
};

type UpdatePostContext = {
  previousPost?: Post;
  previousLists: [readonly unknown[], Post[] | undefined][];
};

type PatchPostContext = {
  previousPost?: Post;
  previousLists: [readonly unknown[], Post[] | undefined][];
};

type DeletePostContext = {
  previousLists: [readonly unknown[], Post[] | undefined][];
};

// Obtener todos los posts (Opcional por userId)
export const usePosts = (userId?: number) => {
  return useQuery({
    queryKey: queryKeys.list(userId),
    queryFn: async ({ signal }) => {
      const url = userId ? `/posts?userId=${userId}` : "/posts";
      return apiClient<Post[]>(url, { signal }); // Pasa el signal para cancelar la petición si se desmonta
    },
  });
};

// Obtener detalle de un post
export const usePost = (id: number) => {
  return useQuery({
    queryKey: queryKeys.detail(id),
    queryFn: ({ signal }) => apiClient<Post>(`/posts/${id}`, { signal }),
    enabled: !!id,
  });
};

// Create post
export const useCreatePost = () => {
  const queryClient = useQueryClient();

  return useMutation<Post, Error, CreatePostInput, CreatePostContext>({
    mutationFn: (newPost) =>
      apiClient<Post>("/posts", {
        method: "POST",
        body: JSON.stringify(newPost),
      }),

    onMutate: async (newPost) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.lists(),
      });

      const previousLists = queryClient.getQueriesData<Post[]>({
        queryKey: queryKeys.lists(),
      });

      const optimisticPost: Post = {
        ...newPost,
        id: Date.now(),
      };

      previousLists.forEach(([queryKey, posts]) => {
        queryClient.setQueryData<Post[]>(queryKey, [
          optimisticPost,
          ...(posts ?? []),
        ]);
      });

      return { previousLists };
    },

    onError: (_error, _variables, context) => {
      context?.previousLists.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.lists(),
      });
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.lists(),
      });
    },
  });
};

export const useUpdatePost = () => {
  const queryClient = useQueryClient();

  return useMutation<Post, Error, Post, UpdatePostContext>({
    mutationFn: (post) =>
      apiClient<Post>(`/posts/${post.id}`, {
        method: "PUT",
        body: JSON.stringify(post),
      }),

    onMutate: async (updatedPost) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.detail(updatedPost.id),
      });

      await queryClient.cancelQueries({
        queryKey: queryKeys.lists(),
      });

      const previousPost = queryClient.getQueryData<Post>(
        queryKeys.detail(updatedPost.id),
      );

      const previousLists = queryClient.getQueriesData<Post[]>({
        queryKey: queryKeys.lists(),
      });

      queryClient.setQueryData(queryKeys.detail(updatedPost.id), updatedPost);

      previousLists.forEach(([queryKey, posts]) => {
        if (!posts) return;

        queryClient.setQueryData<Post[]>(
          queryKey,
          posts.map((post) =>
            post.id === updatedPost.id ? updatedPost : post,
          ),
        );
      });

      return {
        previousPost,
        previousLists,
      };
    },

    onError: (_error, updatedPost, context) => {
      if (context?.previousPost) {
        queryClient.setQueryData(
          queryKeys.detail(updatedPost.id),
          context.previousPost,
        );
      }

      context?.previousLists.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },

    onSuccess: (serverPost) => {
      queryClient.setQueryData(queryKeys.detail(serverPost.id), serverPost);

      const lists = queryClient.getQueriesData<Post[]>({
        queryKey: queryKeys.lists(),
      });

      lists.forEach(([queryKey, posts]) => {
        if (!posts) return;

        queryClient.setQueryData<Post[]>(
          queryKey,
          posts.map((post) => (post.id === serverPost.id ? serverPost : post)),
        );
      });
    },

    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.detail(variables.id),
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.lists(),
      });
    },
  });
};

export const usePatchPost = () => {
  const queryClient = useQueryClient();

  return useMutation<Post, Error, PatchPostInput, PatchPostContext>({
    mutationFn: (patchData) =>
      apiClient<Post>(`/posts/${patchData.id}`, {
        method: "PATCH",
        body: JSON.stringify(patchData),
      }),

    onMutate: async (patchData) => {
      // Cancelar requests en curso
      await queryClient.cancelQueries({
        queryKey: queryKeys.detail(patchData.id),
      });

      await queryClient.cancelQueries({
        queryKey: queryKeys.lists(),
      });

      // Backup detalle
      const previousPost = queryClient.getQueryData<Post>(
        queryKeys.detail(patchData.id),
      );

      // Backup listas
      const previousLists = queryClient.getQueriesData<Post[]>({
        queryKey: queryKeys.lists(),
      });

      // Actualizar detalle optimistamente
      if (previousPost) {
        queryClient.setQueryData<Post>(queryKeys.detail(patchData.id), {
          ...previousPost,
          ...patchData,
        });
      }

      // Actualizar todas las listas optimistamente
      previousLists.forEach(([queryKey, posts]) => {
        if (!posts) return;

        queryClient.setQueryData<Post[]>(
          queryKey,
          posts.map((post) =>
            post.id === patchData.id ? { ...post, ...patchData } : post,
          ),
        );
      });

      return {
        previousPost,
        previousLists,
      };
    },

    onError: (_error, variables, context) => {
      // Rollback detalle
      if (context?.previousPost) {
        queryClient.setQueryData(
          queryKeys.detail(variables.id),
          context.previousPost,
        );
      }

      // Rollback listas
      context?.previousLists.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },

    onSuccess: (serverPost) => {
      // Sincronizar detalle con respuesta real
      queryClient.setQueryData(queryKeys.detail(serverPost.id), serverPost);

      // Sincronizar todas las listas con respuesta real
      const lists = queryClient.getQueriesData<Post[]>({
        queryKey: queryKeys.lists(),
      });

      lists.forEach(([queryKey, posts]) => {
        if (!posts) return;

        queryClient.setQueryData<Post[]>(
          queryKey,
          posts.map((post) => (post.id === serverPost.id ? serverPost : post)),
        );
      });
    },

    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.detail(variables.id),
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.lists(),
      });
    },
  });
};

export const useDeletePost = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, number, DeletePostContext>({
    mutationFn: (id) =>
      apiClient<void>(`/posts/${id}`, {
        method: "DELETE",
      }),

    onMutate: async (id) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.lists(),
      });

      const previousLists = queryClient.getQueriesData<Post[]>({
        queryKey: queryKeys.lists(),
      });

      previousLists.forEach(([queryKey, posts]) => {
        if (!posts) return;

        queryClient.setQueryData<Post[]>(
          queryKey,
          posts.filter((post) => post.id !== id),
        );
      });

      return { previousLists };
    },

    onError: (_error, _id, context) => {
      context?.previousLists.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },

    onSuccess: (_data, id) => {
      queryClient.removeQueries({
        queryKey: queryKeys.detail(id),
      });
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.lists(),
      });
    },
  });
};

/*
Este hook personalizado useDeletePost crea una mutación (react-query) para borrar un post en el servidor y mantiene la caché sincronizada de forma optimista y segura. Usa useQueryClient para manipular la caché y useMutation con tipos: resultado void, error Error, variables number (id), y contexto DeletePostContext (se usa para rollback).

mutationFn realiza la petición DELETE vía apiClient a /posts/${id} y no espera datos de respuesta (void). Es la función que realmente hace la eliminación en el backend.

onMutate implementa la actualización optimista: primero cancela las queries de listas para evitar rifas de concurrencia, luego obtiene todas las entradas de caché que coinciden con queryKeys.lists() (puede haber varias, p. ej. paginadas o filtradas). Para cada lista presente, actualiza la caché local filtrando el post eliminado por id. Devuelve { previousLists } como contexto para poder restaurar si falla.

onError usa ese contexto para hacer rollback: itera previousLists y vuelve a escribir cada entrada anterior en la caché con setQueryData (nota el optional chaining porque context puede ser undefined).

onSuccess y onSettled sincronizan el estado final: onSuccess elimina la query de detalle del post eliminado (queryKeys.detail(id)) para evitar datos huérfanos; onSettled invalida las queries de listas para forzar refetch y asegurar consistencia con el servidor.

Gotchas / observaciones breves:

getQueriesData devuelve pares [queryKey, data], por eso se itera y se usa el segundo elemento como posts.
Hay checks de seguridad (if (!posts) return) y optional chaining al restaurar el contexto.
Es importante que queryKeys.lists() y queryKeys.detail(id) coincidan exactamente con las keys usadas en las queries de lista/detalle para que las actualizaciones/invalideces funcionen correctamente.
*/