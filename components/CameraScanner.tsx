import React, { useRef, useState, useEffect } from "react";

interface CameraScannerProps {
  onCapture: (base64: string) => void;
  onCancel: () => void;
}

export const CameraScanner: React.FC<CameraScannerProps> = ({
  onCapture,
  onCancel,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploadMode, setUploadMode] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [imageQuality, setImageQuality] = useState<
    "good" | "fair" | "poor" | null
  >(null);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        setStream(s);
        if (videoRef.current) {
          videoRef.current.srcObject = s;
        }
      } catch (err) {
        setError(
          "Camera access denied or unavailable. You can upload an image instead."
        );
        setUploadMode(true);
      }
    };
    startCamera();

    return () => {
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const assessImageQuality = (
    base64Image: string
  ): "good" | "fair" | "poor" => {
    // Simple quality assessment based on image characteristics
    const img = new Image();
    img.src = base64Image;

    // Check file size as a proxy for quality
    const base64Length =
      base64Image.split(",")[1]?.length || base64Image.length;
    const fileSizeKB = (base64Length * 3) / 4 / 1024;

    if (fileSizeKB < 50) {
      return "poor";
    } else if (fileSizeKB < 200) {
      return "fair";
    }
    return "good";
  };

  const takePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx?.drawImage(videoRef.current, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    setPreviewImage(dataUrl);
    setImageQuality(assessImageQuality(dataUrl));
  };

  const handleFileUpload = (file: File) => {
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPreviewImage(result);
        setImageQuality(assessImageQuality(result));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = () => {
    setDragActive(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const triggerFileInput = () => {
    document.getElementById("file-upload")?.click();
  };

  const confirmImage = () => {
    if (previewImage) {
      onCapture(previewImage);
    }
  };

  const retakeImage = () => {
    setPreviewImage(null);
    setImageQuality(null);
  };

  const getQualityColor = () => {
    switch (imageQuality) {
      case "good":
        return "text-emerald-400";
      case "fair":
        return "text-amber-400";
      case "poor":
        return "text-red-400";
      default:
        return "text-gray-400";
    }
  };

  const getQualityIcon = () => {
    switch (imageQuality) {
      case "good":
        return "fa-check-circle";
      case "fair":
        return "fa-exclamation-circle";
      case "poor":
        return "fa-exclamation-triangle";
      default:
        return "fa-question-circle";
    }
  };

  const getQualityLabel = () => {
    switch (imageQuality) {
      case "good":
        return "Good Quality";
      case "fair":
        return "Fair Quality";
      case "poor":
        return "Poor Quality";
      default:
        return "";
    }
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-20 p-4 flex items-center justify-between bg-gradient-to-b from-black/60 to-transparent">
        <button
          onClick={previewImage ? retakeImage : onCancel}
          className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm text-white flex items-center justify-center hover:bg-white/30 transition-colors"
        >
          <i
            className={`fa-solid ${
              previewImage ? "fa-arrow-left" : "fa-xmark"
            } text-lg`}
          ></i>
        </button>

        <div className="text-white/90 text-sm font-medium bg-black/30 px-4 py-2 rounded-full backdrop-blur-sm">
          {previewImage
            ? "👀 Preview Mode"
            : uploadMode
            ? "📁 Upload Mode"
            : "📷 Camera Mode"}
        </div>

        {!previewImage && (
          <button
            onClick={() => setUploadMode(!uploadMode)}
            className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm text-white flex items-center justify-center hover:bg-white/30 transition-colors"
          >
            <i
              className={`fa-solid ${
                uploadMode ? "fa-camera" : "fa-upload"
              } text-lg`}
            ></i>
          </button>
        )}
      </div>

      <div className="flex-1 relative overflow-hidden">
        {/* Preview Mode */}
        {previewImage ? (
          <div className="absolute inset-0 flex flex-col">
            {/* Image Preview */}
            <div className="flex-1 relative overflow-hidden bg-gray-900">
              <img
                src={previewImage}
                alt="Preview"
                className="w-full h-full object-contain"
              />

              {/* Quality Indicator */}
              {imageQuality && (
                <div className="absolute top-20 left-4 right-4">
                  <div
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black/60 backdrop-blur-md ${getQualityColor()}`}
                  >
                    <i className={`fa-solid ${getQualityIcon()}`}></i>
                    <span className="text-sm font-medium">
                      {getQualityLabel()}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Preview Actions */}
            <div className="p-6 bg-gray-900">
              {imageQuality === "poor" && (
                <div className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl">
                  <div className="flex items-start gap-3">
                    <i className="fa-solid fa-triangle-exclamation text-red-400 mt-0.5"></i>
                    <div>
                      <p className="text-red-400 text-sm font-medium mb-1">
                        Image quality is low
                      </p>
                      <p className="text-red-300/70 text-xs">
                        This might affect the analysis. Consider uploading a
                        clearer image.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-4">
                <button
                  onClick={retakeImage}
                  className="flex-1 py-4 bg-gray-800 text-white font-bold rounded-2xl hover:bg-gray-700 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  <i className="fa-solid fa-rotate-right"></i>
                  Retake
                </button>
                <button
                  onClick={confirmImage}
                  className="flex-1 py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-xl shadow-indigo-600/30 hover:bg-indigo-700 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  <i className="fa-solid fa-magnifying-glass"></i>
                  Analyze
                </button>
              </div>
            </div>
          </div>
        ) : uploadMode ? (
          /* Upload Mode UI */
          <div
            className={`absolute inset-0 flex flex-col items-center justify-center p-8 transition-colors ${
              dragActive ? "bg-indigo-600/30" : "bg-gray-900"
            }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            {/* Upload Icon */}
            <div
              className={`w-32 h-32 rounded-3xl flex items-center justify-center mb-8 transition-all ${
                dragActive ? "bg-white scale-110" : "bg-gray-800 scale-100"
              }`}
            >
              <i
                className={`fa-solid fa-cloud-arrow-up text-5xl ${
                  dragActive ? "text-indigo-600" : "text-indigo-400"
                }`}
              ></i>
            </div>

            <h2 className="text-2xl font-bold text-white mb-4">
              {dragActive
                ? "Drop it like it's hot! 🔥"
                : "Upload Your Food Label"}
            </h2>

            <p className="text-white/60 text-center max-w-md mb-8">
              Drag and drop an image from your computer, or click the button
              below to browse your files.
            </p>

            {/* Desktop Upload Button */}
            <button
              onClick={triggerFileInput}
              className="px-8 py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-xl shadow-indigo-600/30 hover:bg-indigo-700 transition-all active:scale-95 flex items-center gap-3 mb-6"
            >
              <i className="fa-solid fa-folder-open"></i>
              Choose File
            </button>

            {/* Hidden File Input */}
            <input
              id="file-upload"
              type="file"
              className="hidden"
              accept="image/*"
              onChange={handleInputChange}
            />

            <p className="text-white/40 text-sm">
              Supports JPG, PNG, WEBP • Max 10MB
            </p>
          </div>
        ) : error ? (
          /* Camera Error State */
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-10 text-center bg-gray-900">
            <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mb-6">
              <i className="fa-solid fa-camera text-3xl text-red-400"></i>
            </div>
            <p className="text-lg mb-4">{error}</p>
            <p className="text-white/60 text-sm">
              Switch to upload mode to analyze images from your device.
            </p>
          </div>
        ) : (
          /* Camera View */
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />

            {/* Overlay scanning box */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-64 h-80 border-2 border-dashed border-white/50 rounded-2xl flex items-center justify-center">
                <p className="text-white/70 text-sm font-medium">
                  Align Label Here
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Bottom Controls */}
      {!previewImage && !uploadMode && (
        <div className="p-10 flex items-center justify-between bg-black/80 backdrop-blur-md">
          <button
            onClick={() => setUploadMode(true)}
            className="w-14 h-14 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-colors"
            title="Switch to upload"
          >
            <i className="fa-solid fa-upload text-lg"></i>
          </button>

          <button
            onClick={takePhoto}
            className="w-20 h-20 rounded-full border-4 border-white p-1"
            title="Take photo"
          >
            <div className="w-full h-full rounded-full bg-white active:scale-95 transition-transform"></div>
          </button>

          <label
            className="w-14 h-14 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer"
            title="Choose from gallery"
          >
            <i className="fa-solid fa-image text-lg"></i>
            <input
              type="file"
              className="hidden"
              accept="image/*"
              onChange={(e) =>
                e.target.files?.[0] && handleFileUpload(e.target.files[0])
              }
            />
          </label>
        </div>
      )}
    </div>
  );
};
