import { Button } from "primereact/button";
import { usePosts } from "../api/use-posts";
import type { Post } from "../types/index.ts";
import { DataView } from "primereact/dataview";
import { Skeleton } from "primereact/skeleton";
import { useNavigate } from "react-router-dom";
export const PostList = () => {
  const { data: posts, isLoading, error } = usePosts();
  const navigate = useNavigate();

  const gridItem = (post: Post) => {
    return (
      <div className="col-12 sm:col-6 lg:col-12 xl:col-4 p-2" key={post.id}>
        <div className="p-4 border-1 surface-border surface-card border-round">
          <div className="flex flex-wrap align-items-center justify-content-between gap-2">
            <div className="flex align-items-center gap-2">
              <i className="pi pi-tag"></i>
              <span className="font-semibold">{post.title}</span>
            </div>
          </div>
          <div className="flex flex-column align-items-center gap-3 py-5">
            <div className="text-2xl font-bold">{post.body}</div>
            <div className="text-2xl font-bold">{post.userId}</div>
          </div>
          <div className="flex align-items-center justify-content-end gap-3">
            <Button
              icon="pi pi-pencil"
              className="p-button-rounded"
              raised
              onClick={() => navigate(`/posts/${post.id}/edit`)}></Button>
            <Button
              icon="pi pi-trash"
              className="p-button-rounded"
              severity="danger"
              raised></Button>
          </div>
        </div>
      </div>
    );
  };

  const header = () => {
    return (
      <div className="flex justify-content-between">
        <span>Posts</span>
        <Button
          icon="pi pi-plus"
          className="p-button-rounded"
          raised
          label="Add"
          onClick={() => navigate("/posts/new")}></Button>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="grid">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="col-12 sm:col-6 lg:col-12 xl:col-4 p-2">
            <div className="p-4 border surface-border surface-card border-round">
              <Skeleton className="w-6rem border-round h-1rem mb-2" />
              <Skeleton className="w-full h-10rem mb-3" />
              <Skeleton className="w-8rem h-2rem mb-2" />
              <Skeleton className="w-6rem h-1rem" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="card">
      <DataView
        value={posts}
        itemTemplate={gridItem}
        layout="grid"
        header={header()}
      />
    </div>
  );
};
