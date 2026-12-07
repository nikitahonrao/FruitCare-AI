
import { useRef, useState } from "react";
import axios from "axios";

import {
  Upload,
  Camera,
  ScanSearch,
  Leaf,
  Image as ImageIcon,
  X,
  LoaderCircle,
  CheckCircle2,
  AlertTriangle,
  RotateCcw
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:5000";

function Detection() {
  const [fruit, setFruit] = useState("fig");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  // Handle image selection
  const handleImage = (selectedFile) => {
    if (!selectedFile) return;

    setError("");
    setResult(null);

    if (!selectedFile.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("Image size must be less than 10 MB.");
      return;
    }

    const imageURL = URL.createObjectURL(selectedFile);

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setFile(selectedFile);
    setPreview(imageURL);
  };

  // Remove selected image
  const removeImage = () => {
    if (preview) URL.revokeObjectURL(preview);

    setFile(null);
    setPreview(null);
    setResult(null);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    if (cameraInputRef.current) {
      cameraInputRef.current.value = "";
    }
  };

  // Send image to Flask backend
  const analyzeImage = async () => {
    if (!file) {
      setError("Please upload an image first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();

    formData.append("image", file);
    formData.append("fruit_type", fruit);

    try {
      const response = await axios.post(
        `${API_URL}/api/predict`,
        formData,
        { timeout: 30000 }
      );

      setResult(response.data);

    } catch (err) {
      setError(
        err.response?.data?.error ||
        "Unable to connect to the prediction server. Check whether Flask is running."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="detection-page">

      {/* Page heading */}

      <div className="detection-heading">
        <div>
          <p className="page-label">INTELLIGENT FRUIT ANALYSIS</p>
          <h2>AI Disease Detection</h2>
          <p>
            Upload a fruit image and analyze its possible
            health condition.
          </p>
        </div>

        <div className={fruit === "dragon" ? "ai-status live" : "ai-status"}>
          <span></span>
          {fruit === "dragon"
            ? "YOLO26 Dragon Fruit Model"
            : "Fig: Mock API Mode"}
        </div>
      </div>

      {/* Fruit selection */}

      <section className="detection-panel">

        <div className="panel-heading">
          <div className="step-number">01</div>
          <div>
            <h3>Select Fruit Type</h3>
            <p>Choose the fruit you want to analyze.</p>
          </div>
        </div>

        <div className="fruit-selection">

          <button
            className={
              fruit === "fig"
                ? "fruit-option selected"
                : "fruit-option"
            }
            onClick={() => {
              setFruit("fig");
              setResult(null);
              setError("");
            }}
          >
            <span className="fruit-emoji">🟣</span>
            <span>
              <strong>Fig</strong>
              <small>Fig fruit analysis</small>
            </span>
            {fruit === "fig" && (
              <CheckCircle2 className="selected-check" />
            )}
          </button>

          <button
            className={
              fruit === "dragon"
                ? "fruit-option selected"
                : "fruit-option"
            }
            onClick={() => {
              setFruit("dragon");
              setResult(null);
              setError("");
            }}
          >
            <span className="fruit-emoji">🐉</span>
            <span>
              <strong>Dragon Fruit</strong>
              <small>Dragon fruit analysis</small>
            </span>
            {fruit === "dragon" && (
              <CheckCircle2 className="selected-check" />
            )}
          </button>

        </div>

        {/* Upload section */}

        <div className="panel-heading upload-heading">
          <div className="step-number">02</div>
          <div>
            <h3>Upload Fruit Image</h3>
            <p>Choose an image from your device or camera.</p>
          </div>
        </div>

        <div className="image-upload-area">

          {!preview ? (
            <>
              <div className="upload-icon">
                <ImageIcon size={34} />
              </div>

              <h3>Drag and drop your image here</h3>
              <p>Or choose an image from your device</p>

              <div className="upload-actions">
                <button
                  className="secondary-button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={17} />
                  Browse Images
                </button>

                <button
                  className="secondary-button"
                  onClick={() => cameraInputRef.current?.click()}
                >
                  <Camera size={17} />
                  Open Camera
                </button>
              </div>

              <span className="upload-note">
                Supported: JPG, JPEG, PNG · Maximum 10 MB
              </span>
            </>
          ) : (
            <div className="image-preview-container">
              <img
                src={preview}
                alt="Selected fruit"
                className="detection-preview"
              />

              <button
                className="remove-image"
                onClick={removeImage}
                aria-label="Remove image"
              >
                <X size={18} />
              </button>

              <div className="image-file-label">
                <CheckCircle2 size={16} />
                {file?.name}
              </div>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/jpg"
            hidden
            onChange={(e) => handleImage(e.target.files[0])}
          />

          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            hidden
            onChange={(e) => handleImage(e.target.files[0])}
          />

        </div>

        {/* Error */}

        {error && (
          <div className="error-message">
            <AlertTriangle size={18} />
            {error}
          </div>
        )}

        {/* Analyze button */}

        <button
          className="predict-button"
          onClick={analyzeImage}
          disabled={loading || !file}
        >
          {loading ? (
            <>
              <LoaderCircle className="spin" size={19} />
              Analyzing Image...
            </>
          ) : (
            <>
              <ScanSearch size={19} />
              Analyze Fruit Image
            </>
          )}
        </button>

        <p className="privacy-note">
          Your selected image will be sent to the FruitCare AI
          backend for analysis.
        </p>

      </section>

      {/* Prediction result */}

      {result && (
        <section className="prediction-result">

          <div className="result-top">
            <div>
              <p className="page-label">ANALYSIS COMPLETED</p>
              <h3>Prediction Result</h3>
            </div>

            {result.is_mock === false ? (
              <span className="live-badge">
                YOLO26 LIVE RESULT
              </span>
            ) : (
              <span className="mock-badge">
                DEMO RESULT
              </span>
            )}
          </div>

          <div className="result-body">

            <div className="result-image">
              <div className="result-image-wrapper">
                <img src={preview} alt="Analyzed fruit" />

                {result.detections?.length > 0 &&
                  result.image_size?.width > 0 &&
                  result.image_size?.height > 0 && (
                    <svg
                      className="bbox-overlay"
                      viewBox={`0 0 ${result.image_size.width} ${result.image_size.height}`}
                      preserveAspectRatio="none"
                    >
                      {result.detections.map((det, idx) => {
                        const baseDim = Math.max(
                          result.image_size.width,
                          result.image_size.height
                        );
                        const strokeW = Math.max(2, baseDim * 0.0045);
                        const fontSize = Math.max(12, baseDim * 0.024);
                        const color = det.is_healthy ? "#22c55e" : "#ef4444";
                        const boxW = Math.max(1, det.bbox.x2 - det.bbox.x1);
                        const boxH = Math.max(1, det.bbox.y2 - det.bbox.y1);
                        const labelText = `${det.class_name} ${det.confidence}%`;
                        const tagHeight = fontSize * 1.45;
                        const tagY =
                          det.bbox.y1 >= tagHeight + 4
                            ? det.bbox.y1 - tagHeight
                            : det.bbox.y1;

                        return (
                          <g key={`${det.class_name}-${idx}`}>
                            <rect
                              x={det.bbox.x1}
                              y={det.bbox.y1}
                              width={boxW}
                              height={boxH}
                              fill="none"
                              stroke={color}
                              strokeWidth={strokeW}
                            />
                            <rect
                              x={det.bbox.x1}
                              y={tagY}
                              width={Math.min(
                                result.image_size.width - det.bbox.x1,
                                labelText.length * fontSize * 0.6 + fontSize * 0.8
                              )}
                              height={tagHeight}
                              fill={color}
                            />
                            <text
                              x={det.bbox.x1 + fontSize * 0.35}
                              y={tagY + fontSize * 1.05}
                              fill="#ffffff"
                              fontSize={fontSize}
                              fontWeight="700"
                            >
                              {labelText}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  )}
              </div>
            </div>

            <div className="result-details">

              <span className="result-fruit">
                {fruit === "fig" ? "FIG" : "DRAGON FRUIT"}
              </span>

              <h2>{result.prediction}</h2>

              <span
                className={
                  result.status === "Healthy"
                    ? "disease-status healthy"
                    : result.status === "No Detection"
                    ? "disease-status neutral"
                    : "disease-status"
                }
              >
                {result.status}
              </span>

              <div className="confidence-box">
                <div className="confidence-header">
                  <strong>
                    {result.is_mock === false
                      ? "Top detection confidence"
                      : "Prediction confidence"}
                  </strong>
                  <strong>{result.confidence}%</strong>
                </div>

                <div className="confidence-track">
                  <div
                    className="confidence-fill"
                    style={{
                      width: `${result.confidence}%`
                    }}
                  />
                </div>
              </div>

              <p className="result-description">
                {result.description}
              </p>

              {Array.isArray(result.detections) && (
                <div className="detections-panel">
                  <div className="detections-header">
                    <strong>
                      Detected Regions ({result.detection_count ?? result.detections.length})
                    </strong>
                    <span>{result.model_type}</span>
                  </div>

                  {result.detections.length > 0 ? (
                    <ul className="detections-list">
                      {result.detections.map((det, idx) => (
                        <li
                          key={`${det.class_name}-item-${idx}`}
                          className="detection-item"
                        >
                          <div className="detection-item-main">
                            <span
                              className={
                                det.is_healthy
                                  ? "detection-class healthy"
                                  : "detection-class diseased"
                              }
                            >
                              {det.class_name}
                            </span>
                            <span className="detection-confidence">
                              {det.confidence}%
                            </span>
                          </div>
                          <div className="detection-bbox">
                            Box: [{Math.round(det.bbox.x1)}, {Math.round(det.bbox.y1)},{" "}
                            {Math.round(det.bbox.x2)}, {Math.round(det.bbox.y2)}]
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="no-detections-note">
                      No bounding boxes detected above the confidence threshold.
                    </p>
                  )}
                </div>
              )}

              {result.is_mock !== false && (
                <div className="mock-notice">
                  <AlertTriangle size={17} />
                  <p>
                    This is a temporary mock prediction.
                    It does not represent an actual AI diagnosis.
                  </p>
                </div>
              )}

              <button
                className="secondary-button"
                onClick={removeImage}
              >
                <RotateCcw size={16} />
                Analyze Another Image
              </button>

            </div>
          </div>

        </section>
      )}

      <div className="detection-footer">
        <Leaf size={17} />
        FruitCare AI · Supporting smarter fruit health monitoring
      </div>

    </div>
  );
}

export default Detection;
