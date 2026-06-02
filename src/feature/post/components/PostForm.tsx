/* eslint-disable react-hooks/set-state-in-effect */
import { Button } from "primereact/button";
import { FloatLabel } from "primereact/floatlabel";
import { InputNumber } from "primereact/inputnumber";
import { InputText } from "primereact/inputtext";
import React, { useEffect, useState } from "react";

export interface PostFormValue {
  title: string;
  body: string;
  userId: number;
}

export interface PostFormProps {
  initialValues: PostFormValue;
  submitLabel: string;
  onSubmit: (data: PostFormValue) => Promise<void> | void;
  loading?: boolean;
}

export const PostForm = ({
  initialValues,
  loading = false,
  submitLabel,
  onSubmit,
}: PostFormProps) => {
  const [formData, setFormData] = useState<PostFormValue>(initialValues);

  useEffect(() => {
    setFormData(initialValues);
  }, [initialValues]);

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-column gap-4">
      <FloatLabel>
        <InputText
          id="title"
          value={formData.title}
          onChange={(e) =>
            setFormData((prev) => ({
              ...prev,
              title: e?.target.value,
            }))
          }
        />
        <label htmlFor="title">Title</label>
      </FloatLabel>

      <FloatLabel>
        <label htmlFor="body">Body</label>
        <InputText
          id="body"
          value={formData.body}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, body: e?.target.value }))
          }
        />
      </FloatLabel>

      <FloatLabel>
        <label htmlFor="userId">User id</label>
        <InputNumber
          id="userId"
          value={formData.userId}
          onValueChange={(e) =>
            setFormData((prev) => ({ ...prev, userId: Number(e.value) }))
          }
        />
      </FloatLabel>

      <div className="flex justify-content-end">
        <Button type="submit" label={submitLabel} loading={loading}></Button>
      </div>
    </form>
  );
};
