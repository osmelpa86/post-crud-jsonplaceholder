import { useNavigate, useParams } from "react-router-dom";
import { usePost, useUpdatePost } from "../api/use-posts.ts";
import { Skeleton } from "primereact/skeleton";
import { PostForm, type PostFormValue } from "../components/PostForm.tsx";

export const UserEditPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const updatePost = useUpdatePost();
  const { data: post, isLoading } = usePost(Number(id));

  if (isLoading || updatePost.isPending) {
    return (
      <div className="border-round border-1 surface-border p-4 surface-card">
        <div className="flex mb-3">
          <Skeleton shape="circle" size="4rem" className="mr-2"></Skeleton>
          <div>
            <Skeleton width="10rem" className="mb-2"></Skeleton>
            <Skeleton width="5rem" className="mb-2"></Skeleton>
            <Skeleton height=".5rem"></Skeleton>
          </div>
        </div>
        <Skeleton width="100%" height="150px"></Skeleton>
        <div className="flex justify-content-between mt-3">
          <Skeleton width="4rem" height="2rem"></Skeleton>
          <Skeleton width="4rem" height="2rem"></Skeleton>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="p-4 bg-info border-1 border-round">
        <h3>Post no encontrado</h3>
      </div>
    );
  }

  const handleSubmit = async (value: PostFormValue) => {
    await updatePost.mutateAsync({ id: post.id, ...value });
    navigate("/posts");
  };

  return (
    <PostForm
      initialValues={{ ...post }}
      onSubmit={handleSubmit}
      submitLabel="Edit"
      loading={updatePost.isPending}></PostForm>
  );
};
