import { useRef, useState } from "react";
import { ImagePlus, RefreshCw, Trash2, UploadCloud } from "lucide-react";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];

export default function MediaDropzone({ value, onChange, onError = () => {} }) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const processFile = (file) => {
    if (!file) return;

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      onError("Choose a PNG, JPG or WEBP image.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      onError("The image must be 5 MB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setPreview(typeof reader.result === "string" ? reader.result : "");
      onChange(file);
    };
    reader.onerror = () => onError("The selected image could not be read. Please try another file.");
    reader.readAsDataURL(file);
  };

  const handleInputChange = (event) => {
    processFile(event.target.files?.[0]);
    // Reset so choosing the same file again still triggers a change event.
    event.target.value = "";
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    processFile(event.dataTransfer.files?.[0]);
  };

  const removeImage = () => {
    setPreview("");
    onChange(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div
      className={`ns-product-dropzone${isDragging ? " is-dragging" : ""}${value ? " has-image" : ""}`}
      onDragEnter={(event) => { event.preventDefault(); setIsDragging(true); }}
      onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsDragging(false);
      }}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        className="ns-product-file-input"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleInputChange}
        aria-label="Choose product image"
      />

      {value && preview ? (
        <div className="ns-product-image-preview">
          <img src={preview} alt={`Preview of ${value.name || "selected product image"}`} />
          <div className="ns-product-image-overlay">
            <div className="ns-product-image-file">
              <ImagePlus size={15} />
              <span>{value.name}</span>
              <small>{(value.size / 1024 / 1024).toFixed(2)} MB</small>
            </div>
            <div className="ns-product-image-actions">
              <button type="button" onClick={() => inputRef.current?.click()}>
                <RefreshCw size={14} /> Replace
              </button>
              <button type="button" className="is-remove" onClick={removeImage}>
                <Trash2 size={14} /> Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button className="ns-product-dropzone-trigger" type="button" onClick={() => inputRef.current?.click()}>
          <span className="ns-product-upload-icon"><UploadCloud size={24} /></span>
          <strong>Drop your product image here</strong>
          <span>or click to browse from your computer</span>
          <small>PNG, JPG or WEBP <i /> Maximum size 5 MB</small>
        </button>
      )}
    </div>
  );
}
