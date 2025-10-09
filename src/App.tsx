import React, { useState } from 'react';
import { Video, Camera, Sparkles, Hand, CheckCircle, AlertCircle } from 'lucide-react';

function App() {
  const [selectedForm, setSelectedForm] = useState('Bharatanatyam');
  const [uploadMethod, setUploadMethod] = useState<'image' | 'video' | 'camera'>('image');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [predictionResult, setPredictionResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const scrollToUpload = () => {
    const uploadSection = document.getElementById('upload-section');
    if (uploadSection) {
      uploadSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadedFile(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      setUploadedFile(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const clearFile = () => {
    setUploadedFile(null);
    setPredictionResult(null);
    setError(null);
    // Reset the file input
    const fileInput = document.getElementById('file-upload') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  };

  const handleAnalyze = async () => {
    if (!uploadedFile) return;
    
    setIsAnalyzing(true);
    setError(null);
    setPredictionResult(null);
    
    try {
      const formData = new FormData();
      formData.append('file', uploadedFile);
      
      const response = await fetch('http://localhost:8000/predict', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to analyze image');
      }
      
      const result = await response.json();
      setPredictionResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during analysis');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const renderResults = () => {
    if (error) {
      return (
        <div className="text-center">
          <div className="bg-gradient-to-br from-red-100 to-pink-100 w-28 h-28 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-16 h-16 text-red-600" />
          </div>
          <p className="text-gray-700 font-bold text-lg mb-2 text-red-600">
            Analysis Failed
          </p>
          <p className="text-gray-600 text-sm mb-4">
            {error}
          </p>
          <div className="p-4 bg-red-50 rounded-lg border border-red-200">
            <p className="text-sm text-red-700">Please try uploading a different image</p>
          </div>
        </div>
      );
    }

    if (predictionResult) {
      const { prediction } = predictionResult;
      const confidencePercentage = (prediction.confidence * 100).toFixed(1);
      
      return (
        <div className="text-center">
          <div className="bg-gradient-to-br from-green-100 to-emerald-100 w-28 h-28 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-16 h-16 text-green-600" />
          </div>
          <p className="text-gray-700 font-bold text-lg mb-2 text-green-600">
            Mudra Detected!
          </p>
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border-2 border-green-200 mb-4">
            <h3 className="text-2xl font-bold text-green-800 mb-2">
              {prediction.mudra}
            </h3>
            <p className="text-green-600 font-semibold">
              Confidence: {confidencePercentage}%
            </p>
          </div>
          
          {/* Top 5 Predictions */}
          <div className="text-left">
            <h4 className="text-gray-700 font-bold mb-3 text-center">Top Predictions:</h4>
            <div className="space-y-2">
              {prediction.top5.map((item: any, index: number) => (
                <div key={index} className={`flex justify-between items-center p-3 rounded-lg ${
                  index === 0 ? 'bg-green-100 border-2 border-green-300' : 'bg-gray-50 border border-gray-200'
                }`}>
                  <span className="font-medium text-gray-700">{item.mudra}</span>
                  <span className={`font-bold ${
                    index === 0 ? 'text-green-700' : 'text-gray-600'
                  }`}>
                    {(item.confidence * 100).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  const renderPreview = () => {
    if (!uploadedFile) {
      return (
        <div className="text-center">
          <div className="bg-gradient-to-br from-orange-100 to-yellow-100 w-28 h-28 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
            <Hand className="w-16 h-16 text-orange-600" />
          </div>
          <p className="text-gray-700 font-bold text-lg mb-2">
            Preview Window
          </p>
          <p className="text-gray-600">
            Your media will be shown here
          </p>
          <div className="mt-6 p-4 bg-orange-50 rounded-lg border border-orange-200">
            <p className="text-sm text-orange-700">Upload a file to begin mudra analysis</p>
          </div>
        </div>
      );
    }

    if (uploadedFile.type.startsWith('image/')) {
      return (
        <div className="text-center">
          <div className="mb-4 relative">
            <img
              src={URL.createObjectURL(uploadedFile)}
              alt="Uploaded preview"
              className="w-full h-64 object-cover rounded-xl shadow-lg border-2 border-orange-200"
            />
            <button
              onClick={clearFile}
              className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold transition-colors"
              title="Remove file"
            >
              ×
            </button>
          </div>
          
          {/* Show results if available, otherwise show upload success */}
          {predictionResult || error ? (
            renderResults()
          ) : (
            <>
              <p className="text-gray-700 font-bold text-lg mb-2">
                ✨ Image Uploaded Successfully!
              </p>
              <p className="text-gray-600 text-sm mb-4">
                {uploadedFile.name}
              </p>
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <p className="text-sm text-green-700 font-medium">Ready for mudra analysis</p>
              </div>
            </>
          )}
        </div>
      );
    }

    if (uploadedFile.type.startsWith('video/')) {
      return (
        <div className="text-center">
          <div className="mb-4 relative">
            <video
              src={URL.createObjectURL(uploadedFile)}
              controls
              className="w-full h-64 object-cover rounded-xl shadow-lg border-2 border-orange-200"
            />
            <button
              onClick={clearFile}
              className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold transition-colors"
              title="Remove file"
            >
              ×
            </button>
          </div>
          <p className="text-gray-700 font-bold text-lg mb-2">
            ✨ Video Uploaded Successfully!
          </p>
          <p className="text-gray-600 text-sm mb-4">
            {uploadedFile.name}
          </p>
          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
            <p className="text-sm text-green-700 font-medium">Ready for mudra analysis</p>
          </div>
        </div>
      );
    }

    return (
      <div className="text-center">
        <div className="bg-gradient-to-br from-orange-100 to-yellow-100 w-28 h-28 rounded-full flex items-center justify-center mx-auto mb-6">
          <Video className="w-16 h-16 text-orange-600" />
        </div>
        <p className="text-gray-700 font-bold text-lg mb-2">
          File Uploaded
        </p>
        <p className="text-gray-600 text-sm mb-4">
          {uploadedFile.name}
        </p>
        <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
          <p className="text-sm text-orange-700">File ready for analysis</p>
        </div>
      </div>
    );
  };

  const danceForms = [
    'Bharatanatyam',
    'Kathak',
    'Odissi',
    'Kuchipudi',
    'Manipuri',
    'Mohiniyattam',
    'Kathakali',
    'Sattriya'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-green-50">
      {/* Decorative Pattern Overlay */}
      <div className="fixed inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #f97316 1px, transparent 1px)', backgroundSize: '50px 50px' }}></div>

      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16 relative z-10">
        {/* Logo/Title */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Hand className="w-12 h-12 text-orange-600" />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-orange-600 via-red-600 to-green-600 bg-clip-text text-transparent">
              SANKET
            </h1>
            <Hand className="w-12 h-12 text-green-600 transform scale-x-[-1]" />
          </div>
          <p className="text-lg text-gray-600 italic">Decoding the Language of Classical Indian Dance</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {/* Photo Section */}
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-orange-400 via-red-400 to-yellow-400 rounded-[3rem] blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
            <div className="relative rounded-[2.5rem] border-4 border-orange-400 bg-black shadow-2xl overflow-hidden h-80">
              <img
                src="/image.png"
                alt="Classical Indian Dancers"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
            </div>
          </div>

          {/* Text Section */}
          <div className="rounded-2xl border-4 border-orange-300 bg-gradient-to-br from-white to-orange-50 shadow-2xl overflow-hidden">
            <div className="h-full flex flex-col justify-center px-10 py-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-1 h-12 bg-gradient-to-b from-orange-500 to-green-500 rounded-full"></div>
                  <h2 className="text-3xl font-bold text-gray-800">Ancient Art,</h2>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-1 h-12 bg-gradient-to-b from-green-500 to-orange-500 rounded-full"></div>
                  <h2 className="text-3xl font-bold text-gray-800">Modern Technology</h2>
                </div>
                <p className="text-gray-600 leading-relaxed pl-5 border-l-2 border-orange-200">
                  Unlock the sacred gestures of Indian classical dance. Our AI-powered platform identifies and explains traditional mudras, bridging centuries of cultural heritage with cutting-edge recognition technology.
                </p>
                <div className="flex gap-2 pt-4 pl-5">
                  <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">AI Powered</span>
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">Real-time</span>
                  <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium">Accurate</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Explore Banner */}
        <div className="relative">
          <div className="absolute -inset-1 bg-gradient-to-r from-orange-400 to-green-400 rounded-full blur opacity-20"></div>
          <div className="relative rounded-full border-4 border-orange-500 bg-gradient-to-r from-white to-orange-50 shadow-2xl px-10 py-10 flex flex-col md:flex-row items-center justify-between gap-6 max-w-5xl mx-auto">
            <div className="flex-1 text-center md:text-left">
              <p className="text-sm text-orange-600 font-semibold mb-2 tracking-wide uppercase">Begin Your Journey</p>
              <p className="text-2xl md:text-3xl font-bold text-gray-800">
                Discover the Sacred Language of <span className="text-orange-600">Mudras</span>
              </p>
              <p className="text-gray-600 mt-2">Experience the beauty and meaning behind every gesture</p>
            </div>
            <button
              onClick={scrollToUpload}
              className="bg-gradient-to-r from-orange-500 to-green-500 hover:from-orange-600 hover:to-green-600 text-white font-bold px-12 py-5 rounded-xl transition-all transform hover:scale-105 shadow-xl hover:shadow-2xl flex items-center gap-2 whitespace-nowrap"
            >
              <Sparkles className="w-5 h-5" />
              EXPLORE NOW
            </button>
          </div>
        </div>
      </div>

      {/* Upload Section */}
      <div id="upload-section" className="container mx-auto px-4 py-16 relative z-10">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-gray-800 mb-3">Analyze Your Mudra</h2>
          <p className="text-gray-600">Upload an image or video to identify the classical dance gesture</p>
        </div>
        <div className="max-w-6xl mx-auto bg-gradient-to-br from-orange-100 via-yellow-50 to-green-100 rounded-3xl shadow-2xl p-10 border-2 border-orange-200">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Left Column - Form and Upload */}
            <div className="space-y-6">
              {/* Dance Form Selection */}
              <div>
                <label className="block text-gray-800 font-bold mb-3 text-lg">
                  <span className="bg-orange-500 text-white w-8 h-8 rounded-full inline-flex items-center justify-center mr-2">1</span>
                  Select Dance Form
                </label>
                <select
                  value={selectedForm}
                  onChange={(e) => setSelectedForm(e.target.value)}
                  className="w-full px-5 py-4 rounded-xl border-2 border-orange-300 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200 bg-white shadow-md transition-all font-medium text-gray-700"
                >
                  {danceForms.map((form) => (
                    <option key={form} value={form}>
                      {form}
                    </option>
                  ))}
                </select>
              </div>

              {/* Upload Method Selection */}
              <div>
                <label className="block text-gray-800 font-bold mb-3 text-lg">
                  <span className="bg-orange-500 text-white w-8 h-8 rounded-full inline-flex items-center justify-center mr-2">2</span>
                  Choose Input Method
                </label>
                <div className="flex gap-3">
                  <button
                    onClick={() => setUploadMethod('image')}
                    className={`flex-1 px-4 py-3 rounded-xl font-semibold transition-all transform hover:scale-105 ${
                      uploadMethod === 'image'
                        ? 'bg-gradient-to-r from-orange-400 to-yellow-400 text-white shadow-lg'
                        : 'bg-white text-gray-700 hover:bg-orange-50 border-2 border-orange-200'
                    }`}
                  >
                    Upload Image
                  </button>
                  <button
                    onClick={() => setUploadMethod('video')}
                    className={`flex-1 px-4 py-3 rounded-xl font-semibold transition-all transform hover:scale-105 ${
                      uploadMethod === 'video'
                        ? 'bg-gradient-to-r from-orange-400 to-yellow-400 text-white shadow-lg'
                        : 'bg-white text-gray-700 hover:bg-orange-50 border-2 border-orange-200'
                    }`}
                  >
                    Upload Video
                  </button>
                  <button
                    onClick={() => setUploadMethod('camera')}
                    className={`flex-1 px-4 py-3 rounded-xl font-semibold transition-all transform hover:scale-105 ${
                      uploadMethod === 'camera'
                        ? 'bg-gradient-to-r from-orange-400 to-yellow-400 text-white shadow-lg'
                        : 'bg-white text-gray-700 hover:bg-orange-50 border-2 border-orange-200'
                    }`}
                  >
                    Use Camera
                  </button>
                </div>
              </div>

              {/* File Upload Area */}
              <div 
                className="border-4 border-dashed border-orange-300 rounded-2xl bg-white/80 p-10 text-center hover:border-orange-500 hover:bg-white transition-all cursor-pointer group"
                onDrop={handleDrop}
                onDragOver={handleDragOver}
              >
                <input
                  type="file"
                  id="file-upload"
                  className="hidden"
                  accept={uploadMethod === 'image' ? 'image/*' : 'video/*'}
                  onChange={handleFileUpload}
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <div className="bg-gradient-to-br from-orange-100 to-yellow-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    {uploadMethod === 'video' ? (
                      <Video className="w-10 h-10 text-orange-600" />
                    ) : uploadMethod === 'camera' ? (
                      <Camera className="w-10 h-10 text-orange-600" />
                    ) : (
                      <Hand className="w-10 h-10 text-orange-600" />
                    )}
                  </div>
                  <p className="text-gray-800 font-bold text-lg mb-2">
                    {uploadedFile ? uploadedFile.name : 'Click to upload or drag & drop'}
                  </p>
                  <p className="text-gray-600 text-sm">
                    PNG, JPG, MP4 up to 10MB
                  </p>
                </label>
              </div>

              {/* Analyze Button */}
              <button 
                onClick={handleAnalyze}
                disabled={!uploadedFile || isAnalyzing}
                className={`w-full font-bold py-5 rounded-xl transition-all transform shadow-xl flex items-center justify-center gap-2 ${
                  !uploadedFile || isAnalyzing
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-green-600 to-orange-600 hover:from-green-700 hover:to-orange-700 hover:scale-105 hover:shadow-2xl'
                }`}
              >
                {isAnalyzing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Analyze Mudra
                    <Sparkles className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>

            {/* Right Column - Preview */}
            <div className="bg-gradient-to-br from-white to-orange-50 rounded-2xl shadow-xl border-2 border-orange-200 p-10 flex items-center justify-center min-h-[500px]">
              {renderPreview()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
