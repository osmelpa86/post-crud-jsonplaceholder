import { Card } from "primereact/card";
import { useNavigate } from "react-router-dom";
import { useCreatePost } from "../api/use-posts.ts";
import { PostForm, type PostFormValue } from "../components/PostForm.tsx";

export const UserCreatePage = () => {
  const navigate = useNavigate();
  const createPost = useCreatePost();

  const handleSubmit = async (value: PostFormValue) => {
    await createPost.mutateAsync(value);
    navigate("/posts");
  };

  return (
    <Card title="Add post">
      <PostForm
        initialValues={{
          title: "",
          body: "",
          userId: 1,
        }}
        submitLabel="Add"
        loading={createPost.isPending}
        onSubmit={handleSubmit}></PostForm>
    </Card>
  );
};
