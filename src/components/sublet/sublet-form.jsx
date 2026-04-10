"use client";

import { useRef, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function SubletCreateForm({ createSubletAction }) {
  const formRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [uploadedUrls, setUploadedUrls] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    setFiles(selectedFiles);

    const previews = selectedFiles.map((file) => URL.createObjectURL(file));
    setPreviewUrls(previews);
  };

  const handleUploadImages = async () => {
    if (!files.length) return [];

    setIsUploading(true);

    try {
      const uploaded = [];

      for (const file of files) {
        const fileExt = file.name.split(".").pop();
        const fileName = `${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}.${fileExt}`;
        const filePath = `sublets/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("sublet-images")
          .upload(filePath, file);

        if (uploadError) {
          throw new Error(uploadError.message);
        }

        const { data: publicUrlData } = supabase.storage
          .from("sublet-images")
          .getPublicUrl(filePath);

        uploaded.push(publicUrlData.publicUrl);
      }

      setUploadedUrls(uploaded);
      return uploaded;
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formRef.current) return;

    let finalUrls = uploadedUrls;

    if (files.length && uploadedUrls.length === 0) {
      finalUrls = await handleUploadImages();
    }

    const formData = new FormData(formRef.current);
    formData.set("imageUrls", JSON.stringify(finalUrls));

    await createSubletAction(formData);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <Card className="border border-slate-200 shadow-lg">
        <CardContent className="space-y-6 p-6">
          <div>
            <h2 className="text-xl font-semibold text-hive-navy">
              List your space
            </h2>
            <p className="text-sm text-hive-slate">
              Add details so others can easily view your sublet listing.
            </p>
          </div>

          <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-hive-navy">
                Title
              </label>
              <input
                name="title"
                type="text"
                placeholder="e.g. Cozy room near campus"
                className="mt-1 w-full rounded-md border border-slate-300 p-2 focus:outline-none focus:ring-2 focus:ring-hive-honey"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-hive-navy">
                Monthly Rent ($)
              </label>
              <input
                name="price"
                type="number"
                placeholder="Enter amount"
                className="mt-1 w-full rounded-md border border-slate-300 p-2 focus:outline-none focus:ring-2 focus:ring-hive-honey"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-hive-navy">
               City
              </label>
              <input
                name="city"
                type="text"
                placeholder="e.g. Calgary"
                className="mt-1 w-full rounded-md border border-slate-300 p-2 focus:outline-none focus:ring-2 focus:ring-hive-honey"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-hive-navy">
                  Available From
                </label>
                <input
                  name="availableFrom"
                  type="date"
                  className="mt-1 w-full rounded-md border border-slate-300 p-2 focus:outline-none focus:ring-2 focus:ring-hive-honey"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-hive-navy">
                  Available To
                </label>
                <input
                  name="availableTo"
                  type="date"
                  className="mt-1 w-full rounded-md border border-slate-300 p-2 focus:outline-none focus:ring-2 focus:ring-hive-honey"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-hive-navy">
                Description
              </label>
              <textarea
                name="description"
                rows={4}
                placeholder="Describe the space, amenities, location..."
                className="mt-1 w-full rounded-md border border-slate-300 p-2 focus:outline-none focus:ring-2 focus:ring-hive-honey"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-hive-navy">
                Upload Images
              </label>
              <div className="mt-1 rounded-md border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageChange}
                  className="block w-full text-sm text-hive-slate file:mr-4 file:rounded-md file:border-0 file:bg-hive-honey file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-hive-amber"
                />
                <p className="mt-2 text-xs text-hive-slate">
                  Add one or more photos of the space
                </p>
              </div>

              {previewUrls.length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
                  {previewUrls.map((url, index) => (
                    <img
                      key={index}
                      src={url}
                      alt={`Preview ${index + 1}`}
                      className="h-32 w-full rounded-md object-cover"
                    />
                  ))}
                </div>
              )}
            </div>

            <input
              type="hidden"
              name="imageUrls"
              value={JSON.stringify(uploadedUrls)}
            />

            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={isUploading}
                className="bg-hive-honey px-6 text-white hover:bg-hive-amber"
              >
                {isUploading ? "Uploading..." : "Create Listing"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}