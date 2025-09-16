import React, { useState, useEffect } from 'react';
import { HelpCircle, CheckCircle, XCircle, RefreshCw, BookOpen, Loader } from 'lucide-react';
import axios from 'axios';

const Questions = ({ currentSyllabus }) => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [showAnswers, setShowAnswers] = useState({});
  const [quizMode, setQuizMode] = useState(false);
  const [score, setScore] = useState(null);

  const generateQuestions = async (count = 10) => {
    if (!currentSyllabus) {
      alert('Please upload a syllabus first');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(
        `/api/schedule/questions/${currentSyllabus.syllabusId}`,
        { count, difficulty: 'mixed' }
      );
      setQuestions(response.data.questions);
      setUserAnswers({});
      setShowAnswers({});
      setCurrentQuestion(0);
      setScore(null);
    } catch (error) {
      console.error('Question generation failed:', error);
      alert('Failed to generate questions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSubmit = (questionIndex, answer) => {
    setUserAnswers({
      ...userAnswers,
      [questionIndex]: answer
    });
  };

  const toggleAnswer = (questionIndex) => {
    setShowAnswers({
      ...showAnswers,
      [questionIndex]: !showAnswers[questionIndex]
    });
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach((question, index) => {
      if (question.type === 'multiple-choice') {
        if (userAnswers[index] === question.answer) {
          correct++;
        }
      }
    });
    setScore({
      correct,
      total: questions.filter(q => q.type === 'multiple-choice').length,
      percentage: Math.round((correct / questions.filter(q => q.type === 'multiple-choice').length) * 100)
    });
  };

  useEffect(() => {
    if (currentSyllabus) {
      const fetchExistingQuestions = async () => {
        try {
          const response = await axios.get(`/api/schedule/questions/${currentSyllabus.syllabusId}`);
          if (response.data.length > 0) {
            setQuestions(response.data);
          }
        } catch (error) {
          console.error('Failed to load existing questions:', error);
        }
      };
      fetchExistingQuestions();
    }
  }, [currentSyllabus]);

  if (!currentSyllabus) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">No Syllabus Found</h2>
        <p className="text-gray-600 mb-6">Please upload a syllabus first to generate practice questions</p>
        <button 
          onClick={() => window.location.href = '/upload'}
          className="btn-primary"
        >
          Upload Syllabus
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Practice Questions</h1>
          <p className="text-gray-600">Test your knowledge with AI-generated questions</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setQuizMode(!quizMode)}
            className="btn-secondary"
          >
            {quizMode ? 'Study Mode' : 'Quiz Mode'}
          </button>
          <button
            onClick={() => generateQuestions(10)}
            disabled={loading}
            className="btn-primary flex items-center space-x-2"
          >
            {loading ? (
              <Loader className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            <span>Generate Questions</span>
          </button>
        </div>
      </div>

      {/* Current Syllabus Info */}
      <div className="card bg-blue-50 border-blue-200">
        <div className="flex items-center space-x-3">
          <HelpCircle className="h-5 w-5 text-blue-600" />
          <div>
            <p className="font-medium text-blue-900">Practicing:</p>
            <p className="text-blue-700 text-sm">{currentSyllabus.fileName}</p>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="card text-center py-12">
          <Loader className="h-12 w-12 text-blue-600 mx-auto mb-4 animate-spin" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Generating Practice Questions...
          </h3>
          <p className="text-gray-600">
            Our AI is creating personalized questions based on your syllabus
          </p>
        </div>
      )}

      {/* Score Display */}
      {score && (
        <div className="card bg-green-50 border-green-200">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-green-900 mb-2">Quiz Complete!</h3>
            <div className="text-3xl font-bold text-green-700 mb-2">
              {score.percentage}%
            </div>
            <p className="text-green-800">
              {score.correct} out of {score.total} questions correct
            </p>
            <button
              onClick={() => {
                setScore(null);
                setUserAnswers({});
                setShowAnswers({});
              }}
              className="btn-primary mt-4"
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* Questions Display */}
      {questions.length > 0 && !loading && (
        <div className="space-y-6">
          {/* Quiz Mode Navigation */}
          {quizMode && (
            <div className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">
                    Question {currentQuestion + 1} of {questions.length}
                  </p>
                  <div className="w-64 bg-gray-200 rounded-full h-2 mt-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                    disabled={currentQuestion === 0}
                    className="btn-secondary text-sm"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setCurrentQuestion(Math.min(questions.length - 1, currentQuestion + 1))}
                    disabled={currentQuestion === questions.length - 1}
                    className="btn-primary text-sm"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Questions List */}
          <div className="space-y-4">
            {(quizMode ? [questions[currentQuestion]] : questions).map((question, index) => {
              const actualIndex = quizMode ? currentQuestion : index;
              return (
                <QuestionCard
                  key={actualIndex}
                  question={question}
                  questionIndex={actualIndex}
                  userAnswer={userAnswers[actualIndex]}
                  showAnswer={showAnswers[actualIndex]}
                  onAnswerSubmit={handleAnswerSubmit}
                  onToggleAnswer={toggleAnswer}
                  questionNumber={actualIndex + 1}
                />
              );
            })}
          </div>

          {/* Quiz Actions */}
          {questions.length > 0 && (
            <div className="card">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-600">
                    {Object.keys(userAnswers).length} of {questions.length} questions answered
                  </p>
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      questions.forEach((_, index) => {
                        setShowAnswers(prev => ({ ...prev, [index]: true }));
                      });
                    }}
                    className="btn-secondary"
                  >
                    Show All Answers
                  </button>
                  <button
                    onClick={calculateScore}
                    disabled={Object.keys(userAnswers).length === 0}
                    className="btn-primary"
                  >
                    Calculate Score
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {questions.length === 0 && !loading && (
        <div className="card text-center py-12">
          <HelpCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No Questions Generated Yet
          </h3>
          <p className="text-gray-600 mb-6">
            Click "Generate Questions" to create practice questions from your syllabus
          </p>
          <button
            onClick={() => generateQuestions(10)}
            className="btn-primary"
          >
            Generate Your First Questions
          </button>
        </div>
      )}
    </div>
  );
};

// Question Card Component
const QuestionCard = ({ 
  question, 
  questionIndex, 
  userAnswer, 
  showAnswer, 
  onAnswerSubmit, 
  onToggleAnswer, 
  questionNumber 
}) => {
  const [selectedAnswer, setSelectedAnswer] = useState(userAnswer || '');

  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'hard': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const handleSubmit = () => {
    if (selectedAnswer.trim()) {
      onAnswerSubmit(questionIndex, selectedAnswer);
    }
  };

  return (
    <div className="card">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <span className="text-lg font-semibold text-gray-900">
            Q{questionNumber}
          </span>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(question.difficulty)}`}>
            {question.difficulty || 'Medium'}
          </span>
          {question.topic && (
            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
              {question.topic}
            </span>
          )}
        </div>
        <span className="text-sm text-gray-500 capitalize">
          {question.type || 'Question'}
        </span>
      </div>

      <div className="mb-4">
        <p className="text-gray-900 font-medium mb-4">
          {question.question}
        </p>

        {/* Multiple Choice Options */}
        {question.type === 'multiple-choice' && question.options && (
          <div className="space-y-2 mb-4">
            {question.options.map((option, optionIndex) => (
              <label
                key={optionIndex}
                className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                  selectedAnswer === option 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <input
                  type="radio"
                  name={`question-${questionIndex}`}
                  value={option}
                  checked={selectedAnswer === option}
                  onChange={(e) => {
                    setSelectedAnswer(e.target.value);
                    onAnswerSubmit(questionIndex, e.target.value);
                  }}
                  className="mr-3"
                />
                <span className="text-gray-900">{option}</span>
              </label>
            ))}
          </div>
        )}

        {/* Text Answer */}
        {question.type !== 'multiple-choice' && (
          <div className="mb-4">
            <textarea
              placeholder="Type your answer here..."
              value={selectedAnswer}
              onChange={(e) => setSelectedAnswer(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={4}
            />
            <button
              onClick={handleSubmit}
              disabled={!selectedAnswer.trim()}
              className="btn-primary mt-2 text-sm"
            >
              Submit Answer
            </button>
          </div>
        )}
      </div>

      {/* Answer Section */}
      <div className="border-t pt-4">
        <div className="flex items-center justify-between mb-2">
          <button
            onClick={() => onToggleAnswer(questionIndex)}
            className="flex items-center space-x-2 text-blue-600 hover:text-blue-700"
          >
            {showAnswer ? <XCircle className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
            <span className="text-sm font-medium">
              {showAnswer ? 'Hide Answer' : 'Show Answer'}
            </span>
          </button>
          
          {userAnswer && question.type === 'multiple-choice' && (
            <div className="flex items-center space-x-2">
              {userAnswer === question.answer ? (
                <div className="flex items-center text-green-600">
                  <CheckCircle className="h-4 w-4 mr-1" />
                  <span className="text-sm">Correct</span>
                </div>
              ) : (
                <div className="flex items-center text-red-600">
                  <XCircle className="h-4 w-4 mr-1" />
                  <span className="text-sm">Incorrect</span>
                </div>
              )}
            </div>
          )}
        </div>

        {showAnswer && (
          <div className="bg-gray-50 rounded-lg p-4 space-y-2">
            <div>
              <p className="text-sm font-medium text-gray-700">Answer:</p>
              <p className="text-gray-900">{question.answer}</p>
            </div>
            {question.explanation && (
              <div>
                <p className="text-sm font-medium text-gray-700">Explanation:</p>
                <p className="text-gray-700 text-sm">{question.explanation}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Questions;