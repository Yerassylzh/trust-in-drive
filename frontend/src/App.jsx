import { useState, useMemo, useRef, useEffect } from "react";

import "./App.css";
import logoind from "./assets/logoind.jpg";
import driver from "./assets/driverlogo.jpg";
import Flash from "./assets/flashim.jpg";

import AOS from "aos";
import "aos/dist/aos.css";

import apiService from "./services/apiService";

function App() {
  const [carImage, setCarImage] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [resultsReady, setResultsReady] = useState(false);
  const [cleanliness, setCleanliness] = useState(0);
  const [integrity, setIntegrity] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [aiHint, setAiHint] = useState("");
  const [error, setError] = useState("");

  const fileInputRef = useRef(null);

  useEffect(() => {
    AOS.init({
      duration: 800,
      once: true,
    });
  }, []);

  const isCarPassed = useMemo(() => {
    return integrity >= 70 && cleanliness >= 50;
  }, [integrity, cleanliness]);

  const getProgressClasses = (percentage) => {
    if (percentage >= 70) {
      return {
        bgColor: "bg-gradient-to-r from-lime-400 to-green-500",
        textColor: "text-green-600",
      };
    } else if (percentage >= 40) {
      return {
        bgColor: "bg-gradient-to-r from-amber-400 to-orange-500",
        textColor: "text-orange-600",
      };
    } else {
      return {
        bgColor: "bg-gradient-to-r from-red-500 to-rose-600",
        textColor: "text-red-600",
      };
    }
  };

  const processFile = (file) => {
    if (file && file.type.startsWith("image/")) {
      setCarImage(URL.createObjectURL(file));
      setUploadedFile(file);
      setResultsReady(false); // Reset results when a new image is loaded
      setError(""); // Clear any previous errors
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    processFile(file);
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files[0];
    processFile(file);
  };

  const startAnalysis = async () => {
    if (!uploadedFile) return;

    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setError("");

    try {
      // Simulate progress for better UX
      const progressInterval = setInterval(() => {
        setAnalysisProgress((prev) => {
          if (prev < 90) {
            return prev + 2;
          }
          return prev;
        });
      }, 100);

      // Call both AI models in parallel
      const [dirtinessResult, integrityResult] = await Promise.all([
        apiService.predictDirtiness(uploadedFile),
        apiService.predictIntegrity(uploadedFile),
      ]);

      clearInterval(progressInterval);
      setAnalysisProgress(100);

      // Process results - now using the weighted score directly
      const dirtinessScore = Math.round(dirtinessResult.score);
      const integrityScore = Math.round(integrityResult.score);

      // Set final results
      setTimeout(() => {
        setIsAnalyzing(false);
        setResultsReady(true);
        animateResults(dirtinessScore, integrityScore);
      }, 500);
    } catch (error) {
      console.error("Analysis failed:", error);
      setError(
        error.message || "Анализ не удался. Проверьте подключение к серверу."
      );
      setIsAnalyzing(false);
      setAnalysisProgress(0);
    }
  };

  const animateResults = (finalClean, finalIntegrity) => {
    setCleanliness(0);
    setIntegrity(0);

    const animateValue = (setter, finalValue) => {
      let current = 0;
      const interval = setInterval(() => {
        if (current < finalValue) {
          current++;
          setter(current);
        } else {
          clearInterval(interval);
        }
      }, 20);
    };

    setTimeout(() => animateValue(setCleanliness, finalClean), 100);
    setTimeout(() => animateValue(setIntegrity, finalIntegrity), 100);
  };

  const reset = () => {
    if (carImage) URL.revokeObjectURL(carImage); // Clean up memory
    setCarImage(null);
    setUploadedFile(null);
    setIsAnalyzing(false);
    setResultsReady(false);
    setAnalysisProgress(0);
    setAiHint("");
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div
      className="min-h-screen bg-[#fffee8] flex items-center justify-center p-4 font-[Inter,sans-serif]"
      data-aos="fade-up"
      data-aos-delay="200"
    >
      <main className="relative w-full max-w-[1200px] bg-white rounded-3xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.2)] overflow-hidden ring-1 ring-black/5">
        {/* Декоративные углы */}
        <div className="absolute -left-12 -bottom-12 h-40 w-40 rotate-12 bg-[#c1f21d]/80 pointer-events-none"></div>
        <div className="absolute -right-12 -top-12 h-32 w-32 -rotate-12 bg-[#c1f21d]/80 pointer-events-none"></div>

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 sm:p-8 md:p-10">
          {/* Левая колонка */}
          <div className="lg:col-span-7">
            <div className="flex items-center">
              <img src={logoind} alt="inDrive Logo" className="h-8 w-auto" />
            </div>

            <div className="relative inline-block mt-8">
              <img
                src={Flash}
                alt="Flash"
                className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[105%] h-[150%] z-0 pointer-events-none"
              />
              <h1 className="relative z-10 text-3xl sm:text-4xl font-extrabold leading-tight text-slate-900">
                AI-анализ состояния автомобиля
              </h1>
            </div>

            <div className="relative mt-8 flex flex-col items-center justify-center text-center h-[320px] sm:h-[350px]">
              {/* Conditional rendering in React */}

              {/* Состояние 1: Фото НЕ загружено */}
              {!carImage && (
                <div className="flex flex-col items-center justify-between h-full">
                  <img
                    src={driver}
                    alt="driver"
                    className="max-w-[400px] w-full pointer-events-none"
                  />

                  <label
                    htmlFor="car-upload"
                    className={`w-full max-w-sm cursor-pointer rounded-xl border-2 border-dashed p-4 transition-all ${
                      isDragging
                        ? "border-green-500 bg-green-100/50 scale-105"
                        : "border-slate-300 hover:border-[#c1f21d] hover:bg-lime-50/50"
                    }`}
                    onDragEnter={handleDragEnter}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                    <div className="flex items-center gap-4 pointer-events-none">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                        <svg
                          className="h-8 w-8 text-slate-500"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth="1.5"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
                          />
                        </svg>
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-slate-700">
                          Добавить фото
                        </p>
                        <p className="text-sm text-slate-500">
                          {isDragging ? (
                            <span>Отпустите, чтобы загрузить</span>
                          ) : (
                            <span>Перетащите файл или нажмите</span>
                          )}
                        </p>
                      </div>
                    </div>
                  </label>
                  <input
                    ref={fileInputRef}
                    id="car-upload"
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileUpload}
                  />
                </div>
              )}

              {/* Состояние 2: Фото загружено */}
              {carImage && !isAnalyzing && (
                <div className="flex flex-col items-center justify-center h-full w-full">
                  <div className="relative w-full h-[250px]">
                    <img
                      src={carImage}
                      alt="Превью автомобиля"
                      className="w-full h-full object-contain rounded-lg"
                    />
                  </div>
                  <button
                    onClick={startAnalysis}
                    disabled={isAnalyzing || resultsReady}
                    className="mt-6 flex items-center justify-center gap-3 w-auto bg-[#c1f21d] text-slate-800 font-bold py-3 px-8 rounded-lg text-lg hover:brightness-95 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 shadow-lg hover:shadow-[#c1f21d]/50 focus:ring-4 focus:ring-lime-300"
                  >
                    <span>Анализировать</span>
                  </button>
                </div>
              )}

              {/* Состояние 3: идет анализ */}
              {isAnalyzing && (
                <div className="w-full h-full flex flex-col items-center justify-center road-container">
                  <div className="css-car">
                    <div className="car-body">
                      <div className="car-top-body">
                        <div className="car-window"></div>
                      </div>
                    </div>
                    <div className="wheel back-wheel"></div>
                    <div className="wheel front-wheel"></div>
                    <div className="car-shadow"></div>
                  </div>
                  <div className="road">
                    {/* In React, we create arrays and map over them for loops like v-for */}
                    {[...Array(15)].map((_, i) => (
                      <div key={i} className="line"></div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Правая колонка */}
          <div className="lg:col-span-5 flex items-center">
            <div className="w-full bg-white rounded-2xl border-2 border-[#bbf772]/50 shadow-xl p-6 sm:p-7 min-h-[360px] flex flex-col justify-center">
              {/* Состояние анализа */}
              {isAnalyzing && (
                <div>
                  <h3 className="text-2xl font-bold text-slate-800 text-center">
                    Анализируем...
                  </h3>
                  <p className="text-slate-500 text-center mt-2">
                    AI обрабатывает изображение
                  </p>
                  <div className="w-full bg-slate-200 rounded-full h-4 mt-8 overflow-hidden">
                    {/* Inline styles in React are objects */}
                    <div
                      className="bg-gradient-to-r from-green-400 to-lime-500 h-4 rounded-full transition-all duration-300 ease-linear"
                      style={{ width: `${analysisProgress}%` }}
                    ></div>
                  </div>
                  <p className="text-center mt-2 font-mono font-semibold text-green-700">
                    {analysisProgress}%
                  </p>
                </div>
              )}

              {/* Error state */}
              {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-7">
                  <div className="flex items-center">
                    <svg
                      className="h-5 w-5 mr-2"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span className="text-sm">{error}</span>
                  </div>
                </div>
              )}

              {/* Состояние результата */}
              {resultsReady && (
                <div>
                  <h3 className="text-xl font-semibold text-slate-800">
                    Результат анализа
                  </h3>
                  <div className="mt-6 space-y-5">
                    <div>
                      <div className="flex justify-between items-baseline mb-1">
                        <p className="font-medium text-slate-600">
                          Состояние чистоты
                        </p>
                        <p
                          className={`text-2xl font-bold ${
                            getProgressClasses(cleanliness).textColor
                          }`}
                        >
                          {cleanliness}%
                        </p>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2.5">
                        <div
                          className={`h-2.5 rounded-full transition-all duration-1000 ease-out ${
                            getProgressClasses(cleanliness).bgColor
                          }`}
                          style={{ width: `${cleanliness}%` }}
                        ></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between items-baseline mb-1">
                        <p className="font-medium text-slate-600">
                          Состояние целостности
                        </p>
                        <p
                          className={`text-2xl font-bold ${
                            getProgressClasses(integrity).textColor
                          }`}
                        >
                          {integrity}%
                        </p>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2.5">
                        <div
                          className={`h-2.5 rounded-full transition-all duration-1000 ease-out ${
                            getProgressClasses(integrity).bgColor
                          }`}
                          style={{ width: `${integrity}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                  <div
                    className={`mt-6 p-4 rounded-lg flex items-center justify-between gap-4 ${
                      isCarPassed
                        ? "bg-green-100/60 success-animate"
                        : "bg-red-100/60 shake"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="shrink-0">
                        {isCarPassed ? (
                          <svg
                            className="h-7 w-7 text-green-600 animate-pulse-once"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth="2"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                        ) : (
                          <svg
                            className="h-7 w-7 text-red-600"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth="2"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M12 9v3.75m-.01 3.75h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                        )}
                      </div>
                      <p
                        className={`font-semibold ${
                          isCarPassed ? "text-green-800" : "text-red-800"
                        }`}
                      >
                        {isCarPassed
                          ? "Машина прошла проверку"
                          : "Машина требует внимания"}
                      </p>
                    </div>
                    <button
                      onClick={reset}
                      title="Проверить заново"
                      className="group shrink-0 h-9 w-9 bg-white/60 rounded-full flex items-center justify-center hover:bg-white transition-colors shadow-sm"
                    >
                      <svg
                        className="h-6 w-6 text-slate-600 group-hover:animate-spin"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="2"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M16.023 9.348h4.992M2.985 19.644v-4.992m0 0h4.992m-4.992 0l3.181 3.183a8.25 8.25 0 0011.664 0l3.18-3.185m-4.995-4.993l-3.182-3.182a8.25 8.25 0 00-11.664 0l-3.18 3.185"
                        />
                      </svg>
                    </button>
                  </div>
                  <p className="mt-4 text-center text-sm italic text-slate-600">
                    {aiHint}
                  </p>
                </div>
              )}

              {/* Состояние по умолчанию */}
              {!isAnalyzing && !resultsReady && (
                <div className="text-center">
                  <h3 className="text-xl font-semibold text-slate-800">
                    Результат анализа
                  </h3>
                  <p className="text-slate-500 mt-4 leading-relaxed">
                    Загрузите фотографию вашего автомобиля, и наш AI проверит
                    его состояние.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
