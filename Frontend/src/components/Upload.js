import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload as UploadIcon, FileText, AlertCircle, CheckCircle, Loader } from 'lucide-react';
import axios from 'axios';

const Upload = ({ onSyllabusUpload, user }) => {
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setUploading(true);
    setError('');
    setUploadResult(null);
    setProgress(0);

    const formData = new FormData();
    formData.append('syllabus', file);
    formData.append('studentName', user.name);

    try {
      const response = await axios.post('/api/upload/syllabus', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setProgress(percentCompleted);
        },
      });

      setUploadResult(response.data);
      if (onSyllabusUpload) {
        onSyllabusUpload({
          syllabusId: response.data.syllabusId,
          fileName: response.data.fileName,
          uploadedAt: new Date().toISOString(),
          analysis: response.data.analysis
        });
      }
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.response?.data?.error || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }, [user.name, onSyllabusUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
    disabled: uploading
  });

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Upload Your Syllabus
        </h1>
        <p className="text-gray-600">
          Upload your course syllabus PDF and let our AI analyze it for personalized study planning
        </p>
      </div>

      {/* Upload Area */}
      <div className="card">
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all duration-200
            ${isDragActive 
              ? 'border-blue-500 bg-blue-50' 
              : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
            }
            ${uploading ? 'pointer-events-none opacity-60' : ''}
          `}
        >
          <input {...getInputProps()} />
          
          {uploading ? (
            <div className="space-y-4">
              <Loader className="h-12 w-12 text-blue-600 mx-auto animate-spin" />
              <div className="space-y-2">
                <p className="text-lg font-medium text-gray-900">
                  Processing your syllabus...
                </p>
                <div className="w-full bg-gray-200 rounded-full h-2 max-w-xs mx-auto">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-600">
                  {progress < 50 ? 'Uploading...' : 'Analyzing content with AI...'}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <UploadIcon className="h-12 w-12 text-gray-400 mx-auto" />
              <div>
                <p className="text-lg font-medium text-gray-900">
                  {isDragActive ? 'Drop your PDF here' : 'Drag & drop your syllabus PDF'}
                </p>
                <p className="text-gray-600">
                  or <span className="text-blue-600 font-medium">browse files</span>
                </p>
              </div>
              <div className="text-sm text-gray-500">
                <p>Maximum file size: 10MB</p>
                <p>Supported format: PDF only</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="card bg-red-50 border-red-200 fade-in">
          <div className="flex items-start space-x-3">
            <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
            <div>
              <h3 className="text-red-800 font-medium">Upload Failed</h3>
              <p className="text-red-700 text-sm mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Success Result */}
      {uploadResult && (
        <div className="card bg-green-50 border-green-200 fade-in">
          <div className="flex items-start space-x-3">
            <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-green-800 font-medium mb-2">
                Syllabus Uploaded Successfully! 🎉
              </h3>
              <div className="space-y-2 text-sm">
                <p className="text-green-700">
                  <strong>File:</strong> {uploadResult.fileName}
                </p>
                {uploadResult.analysis && (
                  <>
                    <p className="text-green-700">
                      <strong>Topics Found:</strong> {uploadResult.analysis.topics?.length || 0}
                    </p>
                    <p className="text-green-700">
                      <strong>Estimated Study Time:</strong> {uploadResult.analysis.estimatedStudyTime?.estimatedStudyTime || 'N/A'} minutes
                    </p>
                    <p className="text-green-700">
                      <strong>Pages:</strong> {uploadResult.analysis.pageCount || 'N/A'}
                    </p>
                  </>
                )}
              </div>
              <div className="mt-4 space-x-3">
                <button 
                  onClick={() => window.location.href = '/schedule'}
                  className="btn-primary text-sm"
                >
                  Generate Study Schedule
                </button>
                <button 
                  onClick={() => window.location.href = '/questions'}
                  className="btn-secondary text-sm"
                >
                  Create Practice Questions
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upload Tips */}
      <div className="card bg-blue-50 border-blue-200">
        <h3 className="text-blue-900 font-medium mb-3">📝 Tips for Best Results</h3>
        <ul className="text-blue-800 text-sm space-y-2">
          <li className="flex items-start">
            <span className="text-blue-600 mr-2">•</span>
            Make sure your PDF is clear and readable (not scanned images)
          </li>
          <li className="flex items-start">
            <span className="text-blue-600 mr-2">•</span>
            Include complete syllabus with topics, chapters, and learning objectives
          </li>
          <li className="flex items-start">
            <span className="text-blue-600 mr-2">•</span>
            PDFs with structured content work better than unformatted text
          </li>
          <li className="flex items-start">
            <span className="text-blue-600 mr-2">•</span>
            Our AI will analyze the content and create personalized study materials
          </li>
        </ul>
      </div>

      {/* Recent Uploads */}
      <RecentUploads user={user} />
    </div>
  );
};

// Component for showing recent uploads
const RecentUploads = ({ user }) => {
  const [recentUploads, setRecentUploads] = useState([]);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    const fetchRecentUploads = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`/api/upload/syllabi/${user.id || ''}`);
        setRecentUploads(response.data.slice(0, 3)); // Show only last 3
      } catch (error) {
        console.error('Failed to fetch recent uploads:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentUploads();
  }, [user.id]);

  if (loading || recentUploads.length === 0) {
    return null;
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Uploads</h3>
      <div className="space-y-3">
        {recentUploads.map((upload, index) => (
          <div key={upload.id || index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <FileText className="h-5 w-5 text-gray-600" />
              <div>
                <p className="font-medium text-gray-900 text-sm">
                  {upload.original_name}
                </p>
                <p className="text-xs text-gray-500">
                  Uploaded {new Date(upload.processed_at).toLocaleDateString()}
                </p>
              </div>
            </div>
            <button className="text-blue-600 text-sm font-medium hover:text-blue-700">
              Use This
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Upload;